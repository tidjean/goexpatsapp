<?php

class DefaultClass
{
    public $conn;
    public $urlApi = 'https://tianjin.goexpats.com/';
    public $basePath = '/data/tianjin/';
    public $imagePath = 'images/';
    public $mediaPath = 'media/reviews/photos/';
    
    public function DefaultClass()
    {
        $jm = new JConfig();
        $this->conn = new mysqli($jm->host, $jm->user, $jm->password, $jm->db);
        $this->conn = $this->conn;
        $this->conn->query("SET NAMES 'utf8'");
    }
    
    public function hitpp($cid, $old_hit, $old_fake)
    {
        // change hit = 1
        $fake_hit = 0;//rand(0, 2);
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
            $d = str_replace('src="', 'src="' . $this->urlApi, $d);
            $d = str_replace($this->urlApi.$this->urlApi, $this->urlApi, $d);
            $d = str_replace('<img', '<img style="width:100%;"', $d);
            return $d;
        }
        return $d;
    }

    public function image_resize($src, $dst, $width, $height, $crop = 0)
    {
        $jm = new JConfig();
        if (strpos($src, 'http') === 0) {
            return $src;
        }
        $dstF = $jm->base_api . $dst;
        $dstF = str_replace('api/', '', $dstF);
        if (file_exists($dstF)) {
            return $dst;
        }
        $src = $jm->base_api . $src;
        $src = str_replace('api/', '', $src);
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

    public function getImage($row, $c = 0)
    {

//Peter start here
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $row['contentid'] . " AND MEDIA_TYPE='PHOTO' ORDER BY MAIN_MEDIA DESC";
        $result = $this->conn->query($sql);
        if ($result) {
            $monres = $result->fetch_assoc();
        }

        if ($monres) {
            $image = $this->mediaPath . $monres['rel_path'] . $monres['filename'] . '.' . $monres['file_extension'];
        }

        if ($image == false) {
            $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $row['id'] . " AND MEDIA_TYPE='PHOTO' ORDER BY MAIN_MEDIA DESC";
            $result = $this->conn->query($sql);
            if ($result) {
                $monres = $result->fetch_assoc();
            }

            if ($monres) {
                $image = $this->mediaPath . $monres['rel_path'] . $monres['filename'] . '.' . $monres['file_extension'];
            }

        }

        $img = '';
        if ($image == false) {$image = json_decode($row['images'])->image_fulltext;}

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
            if ($c === 0) {
                $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_100_75';
                $dest = implode('.', $dest);
                if (substr($dest, 0, 1) === '/') {
                    $dest = substr($dest, 1);
                }
                if (!file_exists($dest)) {
                    $this->image_resize($img, $dest, 100, 75, 1);
                }
            } else {
                $dest = implode('.', $dest);
            }
            $img = $this->urlApi . $dest;
        }
        // die($img);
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

    public function close()
    {
        $this->conn->close();
    }

    public function getUserUID()
    {
        $rest_json = file_get_contents("php://input");
        $_POST = json_decode($rest_json, true);
        $alias = $_POST['alias'];

        if ($_POST['code'] === '') {
            return 0;
        }

        $openId = $this->getOpenId();
        if ($openId == null) {
            $openId = $_GET['code'];
        }
        $GLOBALS['openId'] = $openId;

        $sql = "SELECT * FROM `bak_fields_values` WHERE `value` LIKE '" . $openId . "'";
        $result = $this->conn->query($sql);
        if (!$result->num_rows > 0) {
            return 0;
        } else {
            while ($row = $result->fetch_assoc()) {
                return $row['item_id'];
            }
        }
    }

    public function getOpenId()
    {
        $appid = 'wx57d2f234802d3fda';
        $secret = '97c7b4a1af6a71055ea0d5807f6f0bbb';

        //get the sessionkey
        if (isset($_GET['code'])) {
            $_POST['code'] = $_GET['code'];
        }
        $url = "https://api.weixin.qq.com/sns/jscode2session?appid=" . $appid . "&secret=" . $secret . "&js_code=" . $_POST['code'] . "&grant_type=authorization_code";
        $res = file_get_contents($url);
        $json = json_decode($res);
        if (!isset($json->openid)) {
            if ($_POST['code'] != '') {
                return $_POST['code'];
            }
            return 0;
        }
        return $json->openid;
    }

    protected function authenticateopenid($credentials)
    {

        if ($credentials['password'] == "undefined") {
            return -4;
        }
        $db = JFactory::getDbo();

        $query = $db->getQuery(true)
            ->select('value')
            ->from('#__fields_values')
            ->where('item_id=' . $_GET['uid']);
        $db->setQuery($query);
        $openid = $db->loadResult();

        if ($openid) {
            if ($credentials['password'] == $openid) {
                return 1;
            } else {
                return -2;
            }
        } else {
            return 0;
        }
    }

    protected function getRelatedEntries($id)
    {
        $entries = array();
        $entries['classifieds'] = array();
        $entries['places'] = array();
        $entries['articles'] = array();
        $entries['events'] = array();
        $ids_used = array();

        $sql = "SELECT * FROM `bak_jreviews_content` WHERE contentid = " . $id;
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $ids = $row['jr_relatedentries'];
            // var_dump($ids);die();
            $ids = explode('*', $ids);
            foreach ($ids as $i) {

                if ($i > 0) {
                    $sql = "SELECT * FROM `bak_jreviews_content` AS jc
                    LEFT JOIN `bak_content` as c ON jc.contentid = c.id
                    LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
                    WHERE contentid = " . $i . " AND state = 1 AND access = 1";
                    $result2 = $this->conn->query($sql);
                    while ($row2 = $result2->fetch_assoc()) {

                        //Classified
                        if ($row2['jr_typeclas'] != '') {
                            $classified = new Classified();
                            $tmp = $classified->parseAll($row2);
                            $entries['classifieds'][] = $tmp;
                            $ids_used[] = $row2['contentid'];
                        }
                        //places
                        elseif ($row2['jr_businesstype'] != '') {
                            $place = new Place();
                            $tmp = $place->parseAll($row2);
                            $entries['places'][] = $tmp;
                            $ids_used[] = $row2['contentid'];
                        }
                        //event
                        elseif ($row2['catid'] == 228) {
                            $event = new event();
                            $tmp = $event->parseAll($row2);
                            $entries['events'][] = $tmp;
                            $ids_used[] = $row2['contentid'];
                        }
                        // article
                        elseif ($row2['catid'] == 56 || $row2['catid'] == 57 || $row2['catid'] == 65 || $row2['catid'] == 72) {
                            $tmp = array();
                            $tmp['title'] = $row2['title'];
                            $tmp['id'] = $row2['id'];
                            $tmp['img'] = $this->getImage($row2);
                            $entries['articles'][] = $tmp;
                            $ids_used[] = $row2['contentid'];
                        } else {
                            // var_dump($row2);
                            // die();
                        }
                    }
                }
            }
        }

        $sql = "SELECT * FROM `bak_jreviews_content` WHERE jr_relatedentries LIKE '%" . $id . "%'";
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $i = $row['contentid'];

            if ($i > 0) {
                $sql = "SELECT * FROM `bak_jreviews_content` AS jc
                LEFT JOIN `bak_content` as c ON jc.contentid = c.id
                LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
                WHERE contentid = " . $i . " AND state = 1 AND access = 1";
                $result2 = $this->conn->query($sql);
                while ($row2 = $result2->fetch_assoc()) {

                    //Classified
                    if ($row2['jr_typeclas'] != '' && !in_array($row2['contentid'], $ids_used)) {
                        $classified = new Classified();
                        $tmp = $classified->parseAll($row2);
                        $entries['classifieds'][] = $tmp;
                    }
                    //places
                    elseif ($row2['jr_businesstype'] != '' && !in_array($row2['contentid'], $ids_used)) {
                        $place = new Place();
                        $tmp = $place->parseAll($row2);
                        $entries['places'][] = $tmp;
                    }
                    //event
                    elseif ($row2['catid'] == 228 && !in_array($row2['contentid'], $ids_used)) {
                        $event = new event();
                        $tmp = $event->parseAll($row2);
                        $entries['events'][] = $tmp;
                    }
                    // article
                    elseif (($row2['catid'] == 56 || $row2['catid'] == 57 || $row2['catid'] == 65 || $row2['catid'] == 72) && !in_array($row2['contentid'], $ids_used)) {
                        $tmp = array();
                        $tmp['title'] = $row2['title'];
                        $tmp['id'] = $row2['id'];
                        $tmp['img'] = $this->getImage($row2);
                        $entries['articles'][] = $tmp;
                    } else {
                        // var_dump($row2);
                        // die();
                    }
                }
            }
        }
        return $entries;
    }
}
