<?php

class DefaultClass
{
    public $conn;

    public function DefaultClass()
    {
        $jm = new JConfig();
        $this->conn = new mysqli($jm->host, $jm->user, $jm->password, $jm->db);
        $this->conn = $this->conn;
        $this->conn->query("SET NAMES 'utf8'");
    }
    public function hitpp($cid, $old_hit, $old_fake)
    {
        //change hit = 1
        $fake_hit = rand(0, 2);
        $new_hit = $old_hit + $fake_hit + 1;
        $new_fake = $old_fake + $fake_hit;
        $sql = "UPDATE `bak_content` SET `hits` = '" . $new_hit . "'  WHERE `bak_content`.`id` = " . $cid . ";";
        $sql2 = "UPDATE `bak_content` SET  `fakehits` = '" . $new_fake . "'    WHERE `bak_content`.`id` = " . $cid . ";";
        $sql3 = "UPDATE `bak_content` SET  `appview` = `appview`+1    WHERE `bak_content`.`id` = " . $cid . ";";

        $this->conn->query($sql);
        $this->conn->query($sql2);
        $this->conn->query($sql3);
    }

    public function utf8ize($d)
    {
        if (is_array($d)) {
            foreach ($d as $k => $v) {
                $d[$k] = $this->utf8ize($v);
            }
        } elseif (is_string($d)) {
            $d = str_replace('</span> ', '</span>&nbsp;', $d);
            $d = str_replace(' </span>', '&nbsp;</span> ', $d);
            $d = str_replace(' <span', '&nbsp;<span', $d);
            $d = html_entity_decode($d);
            $d = str_replace('src="', 'src="http://jambon.com/', $d);
            $d = str_replace('http://jambon.com/http://jambon.com', 'http://jambon.com', $d);
            $d = str_replace('<img', '<img style="width:100%;"', $d);
            return $d;
        }
        return $d;
    }

    public function image_resize($src, $dst, $width, $height, $crop = 0)
    {
        if (strpos($src, 'http') === 0) {
            return $src;
        }
        $dstF = __DIR__ . '/' . $dst;
        if (file_exists($dstF)) {
            return $dst;
        }
        $src = __DIR__ . '/' . $src;
        if (!list($w, $h) = getimagesize($src)) {
            return '/miniapp/default.gif';
        }

        $type = strtolower(substr(strrchr($src, "."), 1));
        if ($type == 'jpeg') {
            $type = 'jpg';
        }
        switch ($type) {
            case 'bmp':
                $img = imagecreatefromwbmp($src);
                break;
            case 'gif':
                $img = imagecreatefromgif($src);
                break;
            case 'jpg':
                $img = imagecreatefromjpeg($src);
                break;
            case 'png':
                $img = imagecreatefrompng($src);
                break;
            default:
                return '/miniapp/default.gif';
        }

        // resize
        if ($crop) {
            if ($w < $width or $h < $height) {
                return "Picture is too small!";
            }
            $ratio = max($width / $w, $height / $h);
            $h = $height / $ratio;
            $x = ($w - $width / $ratio) / 2;
            $w = $width / $ratio;
        } else {
            if ($w < $width and $h < $height) {
                return "Picture is too small!";
            }
            $ratio = min($width / $w, $height / $h);
            $width = $w * $ratio;
            $height = $h * $ratio;
            $x = 0;
        }

        $new = imagecreatetruecolor($width, $height);

        // preserve transparency
        if ($type == "gif" or $type == "png") {
            imagecolortransparent($new, imagecolorallocatealpha($new, 0, 0, 0, 127));
            imagealphablending($new, false);
            imagesavealpha($new, true);
        }

        imagecopyresampled($new, $img, 0, 0, $x, 0, $width, $height, $w, $h);

        switch ($type) {
            case 'bmp':
                imagewbmp($new, $dstF);
                break;
            case 'gif':
                imagegif($new, $dstF);
                break;
            case 'jpg':
                imagejpeg($new, $dstF);
                break;
            case 'png':
                imagepng($new, $dstF);
                break;
        }
        return $dst;
    }

    public function getUid()
    {
        $sql = "SELECT * FROM `bak_users` WHERE `name` LIKE '" . $_GET['alias'] . "' AND `email` LIKE 'wechat@wechat.cn'";
        $result = $this->conn->query($sql);
        if (!$result->num_rows > 0) {
            $sql = "INSERT INTO `bak_users` (`id`, `name`, `username`, `email`, `registerDate`, lastvisitDate, lastResetTime, params)
         VALUES (NULL, '" . $_POST['alias'] . "', '" . $_POST['alias'] . "', 'wechat@wechat.cn', NOW(), NOW(), NOW(), '{\"timezone\":\"\"}')";
            $this->conn->query($sql);
            $uid = $this->conn->insert_id;
        } else {
            while ($row = $result->fetch_assoc()) {
                $uid = $row['id'];
            }
        }
        return $uid;
    }
    public function getImage($row)
    {
        $img = '';
        $image = json_decode($row['images'])->image_fulltext;
        if ($image == false) {
            preg_match('/<img.+src=[\'"](?P<src>.+?)[\'"].*>/i', $row['introtext'], $image);
            if ($image == false) {
                $img = '/miniapp/default.gif';
            } else {
                $img = $image['src'];
            }
        } else {
            $img = $image;
        }
        if (strpos($img, 'http') === false) {
            $dest = explode('.', $img);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            if (!file_exists($dest)) {
                $this->image_resize($img, $dest, 50, 50, 1);
            }
            $img = 'https://www.tianjinexpats.com/' . $dest;
        }
        return $img;
    }

    public function getMainTags($id)
    {
        $sql = "SELECT text, value
	FROM `bak_jreviews_fieldoptions`
	WHERE fieldid = " . $id;
        $result = $this->conn->query($sql);
        $tags = array();

        while ($row = $result->fetch_assoc()) {
            $tags[] = $row;
        }
        return $tags;
    }

    public function getSubTags($value)
    {
        $sql = "SELECT text, value
	FROM `bak_jreviews_fieldoptions`
	WHERE control_value like '*" . $value . "*'";
        $result = $this->conn->query($sql);
        $tags = array();

        while ($row = $result->fetch_assoc()) {
            $tags[] = $row;
        }
        return $tags;
    }

    public function getTagsColumns()
    {
        $sql = "SELECT name
	FROM `bak_jreviews_fields`
	WHERE name LIKE '%type'";

        $result = $this->conn->query($sql);
        $tagsColumns = array('jr_keywords', 'jr_services', 'jr_selling', 'jr_sport', 'jr_culturalinterest');

        while ($row = $result->fetch_assoc()) {
            $tagsColumns[] = $row["name"];
        }
        return $tagsColumns;
    }

    public function close(){
        $this->conn->close();
    }

    function getUserUID () 
{
    $rest_json = file_get_contents("php://input");
    $_POST = json_decode($rest_json, true);
    $alias = $_POST['alias'];
    $appid = 'wx57d2f234802d3fda';
    $secret = '97c7b4a1af6a71055ea0d5807f6f0bbb';

    if ($_POST['code'] === '') {
        return 0;
    }
    
    //get the sessionkey
    $url = "https://api.weixin.qq.com/sns/jscode2session?appid=".$appid."&secret=".$secret."&js_code=".$_POST['code']."&grant_type=authorization_code";
    $res = file_get_contents($url);
    $json = json_decode($res);
    var_dump($res);die();
    if (!isset($json->openid)) {
        return 0;   
    }
    $openId = $json->openid;
    $sql = "SELECT * FROM `bak_users` WHERE `wechatId` LIKE '" . $openId ."'";
    $result = $this->conn->query($sql);
    if (!$result->num_rows > 0) {
        define( '_JEXEC', 1 );
        define('JPATH_BASE', '.' );
        define( 'DS', DIRECTORY_SEPARATOR );

        require_once ( JPATH_BASE .DS.'includes'.DS.'defines.php' );
        require_once ( JPATH_BASE .DS.'includes'.DS.'framework.php' );

        $app = JFactory::getApplication('site');
        $app->initialise();

        $udata = array(
            'name'=>$alias,
            'username'=>$alias,
            'password'=>'wechat',
            'email'=> strtolower(preg_replace('/[^a-zA-Z0-9-_\.]/','', $alias)) . '@tianjinexpats.com',
            'wechatId'=>$openId,
            'groups'=>array(2), // set the usergroup(s) here (id)
            
        );
        
        $user = new JUser;
        try{
            $user->bind($udata);         
            $user->save();
            if ($user->id == 0) {
                $rnd = mt_rand (10,100);
                $user = new JUser;
                $udata['name'] .= '-'.$rnd;
                $udata['username'] .= '-'.$rnd;
                $udata['email'] = strtolower(preg_replace('/[^a-zA-Z0-9-_\.]/', '', $udata['name'])) . '@tianjinexpats.com';
                try{
                    $user->bind($udata);         
                    $user->save();
                    return $user->id;
        
                } catch (Exception $ex) {
                    echo 'Exception: ',  $e->getMessage(), '\n';
                }
            }
            return $user->id;

        } catch (Exception $ex) {
            echo 'Exception: ',  $e->getMessage(), '\n';
        }
    } else {
        while ($row = $result->fetch_assoc()) {
            return $row['id'];
        }
    }
}
}
