<?php
// error_reporting(0);
require 'configuration.php';
include 'simple_html_dom.php';

$jm = new JConfig();
$action = $_GET['action'];

header("content-type:text/html; charset=utf8");

$conn = new mysqli($jm->host, $jm->user, $jm->password, $jm->db);
$conn->query("SET NAMES 'utf8'");

function hitpp($conn, $cid, $old_hit, $old_fake)
{
    //change hit = 1
    $fake_hit = rand(0, 2);
    $new_hit = $old_hit + $fake_hit + 1;
    $new_fake = $old_fake + $fake_hit;
    $sql = "UPDATE `bak_content` SET `hits` = '" . $new_hit . "'  WHERE `bak_content`.`id` = " . $cid . ";";
    $sql2 = "UPDATE `bak_content` SET  `fakehits` = '" . $new_fake . "'    WHERE `bak_content`.`id` = " . $cid . ";";
    $sql3 = "UPDATE `bak_content` SET  `appview` = `appview`+1    WHERE `bak_content`.`id` = " . $cid . ";";

    $conn->query($sql);
    $conn->query($sql2);
    $conn->query($sql3);
}

function utf8ize($d)
{
    if (is_array($d)) {
        foreach ($d as $k => $v) {
            $d[$k] = utf8ize($v);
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

function image_resize($src, $dst, $width, $height, $crop = 0)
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

function getMainTags($conn, $id)
{
    $sql = "SELECT text, value
	FROM `bak_jreviews_fieldoptions`
	WHERE fieldid = " . $id;
    $result = $conn->query($sql);
    $tags = array();

    while ($row = $result->fetch_assoc()) {
        $tags[] = $row;
    }
    return $tags;
}

function getSubTags($conn, $value)
{
    $sql = "SELECT text, value
	FROM `bak_jreviews_fieldoptions`
	WHERE control_value like '*" . $value . "*'";
    $result = $conn->query($sql);
    $tags = array();

    while ($row = $result->fetch_assoc()) {
        $tags[] = $row;
    }
    return $tags;
}

function getTagsColumns($conn)
{
    $sql = "SELECT name
	FROM `bak_jreviews_fields`
	WHERE name LIKE '%type'";

    $result = $conn->query($sql);
    $tagsColumns = array('jr_keywords', 'jr_services', 'jr_selling', 'jr_sport', 'jr_culturalinterest');

    while ($row = $result->fetch_assoc()) {
        $tagsColumns[] = $row["name"];
    }
    return $tagsColumns;
}

function getImage($row)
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
            image_resize($img, $dest, 50, 50, 1);
        }
        $img = 'https://www.tianjinexpats.com/' . $dest;
    }
    return $img;
}

function getUserUID($alias, $conn)
{
    $appid = 'wx57d2f234802d3fda';
    $secret = '97c7b4a1af6a71055ea0d5807f6f0bbb';

    $rest_json = file_get_contents("php://input");
    $_POST = json_decode($rest_json, true);
    $alias = $_POST['alias'];
    $appid = 'wx57d2f234802d3fda';
    $secret = '97c7b4a1af6a71055ea0d5807f6f0bbb';

    //get the sessionkey
    $url = "https://api.weixin.qq.com/sns/jscode2session?appid=" . $appid . "&secret=" . $secret . "&js_code=" . $_POST['code'] . "&grant_type=authorization_code";
    $res = file_get_contents($url);
    $openId = json_decode($res)->openid;

    $sql = "SELECT * FROM `bak_users` WHERE `wechatId` LIKE '" . $openId . "'";
    $result = $conn->query($sql);
    if (!$result->num_rows > 0) {
        define('_JEXEC', 1);
        define('JPATH_BASE', '.');
        define('DS', DIRECTORY_SEPARATOR);

        require_once JPATH_BASE . DS . 'includes' . DS . 'defines.php';
        require_once JPATH_BASE . DS . 'includes' . DS . 'framework.php';

        $app = JFactory::getApplication('site');
        $app->initialise();

        $udata = array(
            'name' => $_GET['alias'],
            'username' => $_GET['alias'],
            'password' => 'wechat',
            'email' => 'exemple@tianjinexpats.com',
            'groups' => array(2), // set the usergroup(s) here (id)
        );

        $user = new JUser;

        try {
            $user->bind($udata);
            $user->save();
            if ($user->id == 0) {
                $rnd = mt_rand(10, 100);
                $user = new JUser;
                $udata['name'] .= '-' . $rnd;
                $udata['username'] .= '-' . $rnd;
                $udata['email'] = strtolower(preg_replace('/[^a-zA-Z0-9-_\.]/', '', $udata['name'])) . '@tianjinexpats.com';
                try {
                    $user->bind($udata);
                    $user->save();
                    return $user->id;

                } catch (Exception $ex) {
                    echo 'Exception: ', $e->getMessage(), '\n';
                }
            }
            return $user->id;

        } catch (Exception $ex) {
            echo 'Exception: ', $e->getMessage(), '\n';
        }
    } else {
        while ($row = $result->fetch_assoc()) {
            return $row['id'];
        }
    }
}

switch ($action) {
    case 'feed':

        //get the places
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE  state = 1';
        $tags = getMainTags($conn, 49);
        $sql .= " AND (";
        foreach ($tags as $k => $tag) {
            if ($k == 0) {
                $sql .= " jr_businesstype like '%" . $tag["value"] . "%'";
            } else {
                $sql .= " OR jr_businesstype like '%" . $tag["value"] . "%'";
            }
        }
        $sql .= ")";
        $sql .= 'ORDER BY c.`modified` DESC LIMIT 5';
        $result = $conn->query($sql);

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $image = json_decode($row['images'])->image_fulltext;
            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = image_resize($image, $dest, 50, 50, 1);
            $tmp['type'] = 'place';
            $tmp['date'] = $row['modified'];
            $tmp['color'] = 'marron';
            $places[] = $tmp;
        }

        //get the events
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.catid = 228 AND  state = 1 AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
        ORDER BY jc.jr_eventday ASC
        LIMIT 5';

        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['price'] = $row['jr_eventprice'];

            $image = json_decode($row['images'])->image_fulltext;
            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = image_resize($image, $dest, 50, 50, 1);
            $tmp['type'] = 'event';
            $tmp['date'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $tmp['date'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $tmp['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $tmp['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $tmp['end'] = '';
            }
            $tmp['color'] = 'marron';
            $events[] = $tmp;
        }

        $tmp = $places;
        $tmp = array_reverse($tmp);
        $ret = array();
        foreach ($events as $k => $e) {
            if ($k < 3) {
                $ret[] = $e;
            }
        }
        $ret = array_merge($ret, $tmp);
        foreach ($events as $k => $e) {
            if ($k >= 3) {
                $ret[] = $e;
            }
        }

        echo json_encode(array('success' => true, 'obj' => ($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'lifestyle':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_content`
        WHERE `catid` = 57
        ORDER BY `bak_content`.`modified` DESC LIMIT " . $page . ",20";
        $ret = array();
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'what':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_content` WHERE `catid` = 72
        ORDER BY `bak_content`.`modified` DESC LIMIT " . $page . ",20";
        $ret = array();
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'howto':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_content`
        WHERE `catid` = 65
        ORDER BY `bak_content`.`modified` DESC LIMIT " . $page . ",20";
        $ret = array();
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'business':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_content`
        WHERE `catid` = 56
        ORDER BY `bak_content`.`modified` DESC LIMIT " . $page . ",20";
        $ret = array();
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'article':
        $sql = "SELECT * FROM `bak_content` WHERE `id` = " . $_GET['id'];
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            hitpp($conn, $_GET['id'], $row['hits'], $row['fakehits']);
            echo json_encode(array('success' => true, 'obj' => utf8ize($row)), JSON_UNESCAPED_UNICODE);
        }

        break;
    case 'places':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }

        $sql = "SELECT *
            FROM `bak_jreviews_content` as jc
            LEFT JOIN `bak_content` as c ON jc.contentid = c.id
            LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
            WHERE state = 1";

        if ($_GET["tag"] == 49 || !isset($_GET['tag'])) {
            $tags = getMainTags($conn, 49);
            $sql .= " AND (";
            foreach ($tags as $k => $tag) {
                if ($k == 0) {
                    $sql .= " jr_businesstype like '%" . $tag["value"] . "%'";
                } else {
                    $sql .= " OR jr_businesstype like '%" . $tag["value"] . "%'";
                }
            }
            $sql .= ")";

            if (isset($_GET['name'])) {
                $sql .= " AND c.title LIKE '%" . $_GET['name'] . "%'";
            }
        } else {
            $sql .= " AND ( jr_businesstype like '%*" . $_GET["tag"] . "*%'";
            $tagsColumns = getTagsColumns($conn);
            foreach ($tagsColumns as $columns) {
                $sql .= " OR " . $columns . " like '%*" . $_GET["tag"] . "*%'";
            }
            $sql .= ")";
        }

        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql .= " ORDER BY jc.featured DESC, r.user_rating DESC, r.user_rating_count DESC
        LIMIT " . $page . ",20";

        $result = $conn->query($sql);
        $results = array();

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2; //substr($row['user_rating'],0,3);
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }

        //get tags
        if (isset($_GET['tag'])) {
            $pid = $_GET['tag'];
        } else {
            $pid = 49;
        }
        if ($pid == 49) {
            $tags = getMainTags($conn, $pid);
        } else {
            $tags = getSubTags($conn, $pid);
        }

        echo json_encode(
            array('success' => true, 'obj' => utf8ize($ret), 'options' => array(
                'tags' => $tags,
            )), JSON_UNESCAPED_UNICODE);
        break;

    case 'place':
        $sql = "SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.`id` = " . $_GET['id'];
        $result = $conn->query($sql);
        $ret = array();
        while ($row = $result->fetch_assoc()) {
            //get the tags
            $listTags = array();
            $tagsColumns = getTagsColumns($conn);
            foreach ($tagsColumns as $column) {
                $tmp = explode('*', $row[$column]);
                foreach ($tmp as $t) {
                    if ($t != '') {
                        $listTags[] = "'" . $t . "'";
                    }
                }

            }
            $listTags = implode(',', $listTags);
            $sql = "SELECT text, value FROM `bak_jreviews_fieldoptions` WHERE `value` in (" . $listTags . ")";
            $result2 = $conn->query($sql);
            $row['tags'] = array();
            while ($row2 = $result2->fetch_assoc()) {
                $row['tags'][] = $row2;
            }

            //user rating
            hitpp($conn, $_GET['id'], $row['hits'], $row['fakehits']);
            $row['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2; //substr($row['user_rating'],0,3);
            $row['user_rating'] = substr($row['user_rating'], 0, 3);

            $row['introtext'] = strip_tags($row['introtext']);
            $row['introtext'] = mb_substr($row['introtext'], 0, 100) . " ...";
            $ret = $row;
        }

        //get the district
        $sql = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE value LIKE '" . str_replace('*', '', $ret['jr_district']) . "'";
        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $ret['district'] = $row['text'];
        }

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'];
        $result = $conn->query($sql);
        $ret['pictures'] = array();
        while ($row = $result->fetch_assoc()) {
            $ret['pictures'][] = $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }

        //get the reviews
        $sql = "SELECT * FROM `bak_jreviews_comments` WHERE `pid` = " . $_GET['id'] . " AND published = 1 ORDER BY created DESC";
        $result = $conn->query($sql);
        $ret['reviews'] = array();
        $reviewed = false;
        while ($row = $result->fetch_assoc()) {
            $row['rating'] = substr($row['rating'], 0, 3);
            $row['rating_png'] = round($row['rating'] * 2, 0) / 2;
            $row['created'] = date('d/m/Y', strtotime(substr($row['created'], 0, 10)));
            $row['comments'] = strip_tags($row['comments']);
            $ret['reviews'][] = $row;

            if ($row['userid'] == $uid) {
                $reviewed = true;
            }
        }
        $ret['reviewed'] = $reviewed;

        //get events
        $ret['events'] = array();
        $sql = 'SELECT * FROM bak_jreviews_content as jc LEFT JOIN bak_content as c ON jc.contentid = c.id
         LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
         WHERE c.catid = 228 AND state = 1
          AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
          AND jr_eventlocation LIKE "*' . $_GET['id'] . '*"';
        $sql .= ' ORDER BY jc.jr_eventday ASC';
        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['date'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $tmp['date'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $tmp['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $tmp['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $tmp['end'] = '';
            }
            $image = json_decode($row['images'])->image_fulltext;

            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = image_resize($image, $dest, 50, 50, 1);
            $ret['events'][] = $tmp;
        }

        //get old events
        $ret['old_events'] = array();
        $sql = 'SELECT * FROM bak_jreviews_content as jc LEFT JOIN bak_content as c ON jc.contentid = c.id
         LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
         WHERE c.catid = 228 AND state = 1
          AND jr_eventday < (NOW()- INTERVAL 1 DAY)
          AND jr_eventlocation LIKE "*' . $_GET['id'] . '*"';
        $sql .= ' ORDER BY jc.jr_eventday DESC LIMIT 0, 10';

        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['date'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $tmp['date'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $tmp['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $tmp['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $tmp['end'] = '';
            }
            $image = json_decode($row['images'])->image_fulltext;

            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = image_resize($image, $dest, 50, 50, 1);
            $ret['old_events'][] = $tmp;
        }

        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'events':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = 'SELECT * FROM bak_jreviews_content as jc LEFT JOIN bak_content as c ON jc.contentid = c.id LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id  WHERE c.catid = 228 AND state = 1 AND ((jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW()))';
        $sql .= ' ORDER BY jc.jr_eventday ASC';
        // LIMIT ' . $page . ', 20';

        $ret = array();
        $result = $conn->query($sql);

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['date'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $tmp['date'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $tmp['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $tmp['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $tmp['end'] = '';
            }
            $tmp['img'] = getImage($row);
            $tmp['price'] = $row['jr_eventprice'];
            $ret[] = $tmp;
        }

        echo json_encode(
            array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'event':
        $sql = "SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        WHERE c.`id` = " . $_GET['id'];
        $result = $conn->query($sql);
        $ret = array();
        $ret['location'] = array();

        while ($row = $result->fetch_assoc()) {
            hitpp($conn, $_GET['id'], $row['hits'], $row['fakehits']);

            $ret = array();
            $ret['start'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $ret['start'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $ret['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $ret['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $ret['end'] = '';
            }
            $ret['title'] = $row['title'];
            $ret['id'] = $row['id'];
            $ret['introtext'] = strip_tags($row['introtext']);
            $ret['introtext'] = mb_substr($ret['introtext'], 0, 100) . " ...";
            $ret['location']['id'] = str_replace('*', '', $row['jr_eventlocation']);
            $ret['contact_name'] = $row['jr_name'];
            $ret['contact_wechat'] = $row['jr_wechatci'];
            $ret['contact_email'] = $row['jr_emailci'];
            $ret['contact_tel'] = $row['jr_telephoneinf'];
            $ret['contact_web'] = $row['jr_web'];
            $ret['price'] = $row['jr_eventprice'];
        }

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'];
        $result = $conn->query($sql);
        $ret['pictures'] = array();
        while ($row = $result->fetch_assoc()) {
            $ret['pictures'][] = $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }

        //get the VEnue infos
        $sql = "SELECT * FROM bak_jreviews_content as jc
         LEFT JOIN bak_content as c ON jc.contentid = c.id
         LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
         WHERE c.`id` = " . $ret['location']['id'];
        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $ret['location']['name'] = $row['title'];
            $ret['location']['address'] = $row['jr_englishaddress'] . '(' . $row['jr_localaddress'] . ')';
            $ret['location']['jr_longitude'] = $row['jr_longitude'];
            $ret['location']['jr_latitude'] = $row['jr_latitude'];
        }

        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'reviews':
        $sql = "SELECT c.title as title , r.title as titleReview, jc.contentid, r.rating, c.created, c.images
        FROM `bak_jreviews_comments` as r
        JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        WHERE (r.published = 1 AND r.listing_type_id  = 1)
        ORDER BY r.`created` DESC
        LIMIT 40";
        $result = $conn->query($sql);
        $ret = array();
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['rating'] = substr($row['rating'], 0, 3);
            $tmp['rating_png'] = round($row['rating'] * 2, 0) / 2;
            $tmp['created'] = date('d/m/Y', strtotime(substr($row['created'], 0, 10)));
            $tmp['title'] = $row['title'];

            $tmp['titleReview'] = $row['titleReview'];
            $tmp['idReview'] = $row['contentid'];
            $tmp['imgReview'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => utf8ize($ret)), JSON_UNESCAPED_UNICODE);
        break;
    case 'ad':
        $ad = rand(1, 12);
        $ret = array(
            'txt' => 'Gallery',
            'img' => 'http://jambon.com/ads/' . $ad . '.png',
        );
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
        break;
    case 'gallery':
        $c = 1;
        $gallery = [];
        $nbLine = -1;
        if (($handle = fopen("ads.csv", "r")) !== false) {
            while (($data = fgetcsv($handle, 1000, ",")) !== false) {
                $nbLine++;
            }
        }
        $ad = rand(1, $nbLine);
        if (($handle = fopen("ads.csv", "r")) !== false) {
            while (($data = fgetcsv($handle, 1000, ",")) !== false) {
                if ($ad == $c) {
                    $data = explode(';', $data[0]);
                    $gallery['title'] = $data[0];
                    $gallery['url'] = $data[1];
                    $gallery['img'] = $data[2];
                }
                $c++;
            }
            fclose($handle);
        }
        echo json_encode(array('success' => true, 'obj' => $gallery), JSON_UNESCAPED_UNICODE);
        break;
    case 'post_review':
        // curl -H "Content-Type: application/json" -X POST -d '{"title":"title test", "comment":"commentABC", "alias":"test123","place_id":"2931", "environment":"4", "quality":"4", "service":"4", "price":"4", "expatready":"4"}' http://ltj.com/api2.php?action=post_review
        $rest_json = file_get_contents("php://input");
        $_POST = json_decode($rest_json, true);

        $_GET['alias'] = $_POST['alias'];
        //create the user
        $uid = getUserUID($_GET['alias'], $conn);

        //insert the comment
        $sql = "INSERT INTO `bak_jreviews_comments` (`id`, `pid`, `listing_type_id`, `mode`, `created`, `modified`, `userid`, `name`, `username`, `email`, `location`, `title`, `comments`, `author`, `rating`, `published`, `ipaddress`, `posts`, `owner_reply_text`, `owner_reply_created`, `owner_reply_approved`, `owner_reply_note`, `vote_helpful`, `vote_total`, `review_note`, `media_count`, `video_count`, `photo_count`, `audio_count`, `attachment_count`)
         VALUES (NULL, '" . $_POST['place_id'] . "', '1', 'com_content', NOW(), NOW(), '" . $uid . "', '" . $_POST['alias'] . "', '" . $_POST['alias'] . "', 'wechat@wechat.cn', '', '" . $_POST['title'] . "', '" . $_POST['comment'] . "', '0', '" . $average . "', '0', '', '0', '', NOW(), '0', '', '0', '0', '', '0', '0', '0', '0', '0');";
        $conn->query($sql);
        $cid = $conn->insert_id;

        //insert criterias
        $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
         VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '1', '" . $_POST['environment'] . "'); ";
        $conn->query($sql);
        $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
         VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '3', '" . $_POST['quality'] . "'); ";
        $conn->query($sql);
        $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
         VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '4', '" . $_POST['service'] . "'); ";
        $conn->query($sql);
        $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
         VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '5', '" . $_POST['price'] . "'); ";
        $conn->query($sql);
        $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
         VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '6', '" . $_POST['expatready'] . "'); ";
        $conn->query($sql);

        // // update the total ranking
        // $sql = "SELECT * FROM `bak_jreviews_listing_totals` WHERE `listing_id` = " . $_POST['place_id'] . " AND `bak_jreviews_listing_totals`.`extension` = 'com_content';";
        // $result = $conn->query($sql);
        // while ($row = $result->fetch_assoc()) {
        //     $total = $row;
        // }

        // //calcul averga
        // $average = $_POST['environment'] + $_POST['quality'] + $_POST['service'] + $_POST['price'] + $_POST['expatready'];
        // $average = $average / 5;
        // $average = round($average, 1, PHP_ROUND_HALF_UP);
        // $average = floor($average * 2) / 2;

        // $user_rating_count = $total['user_rating_count'] + 1;

        // $user_criteria_rating = explode(',', $total['user_criteria_rating']);
        // $user_criteria_rating_count = explode(',', $total['user_criteria_rating_count']);

        // foreach ($user_criteria_rating_count as $k => $e) {
        //     $user_criteria_rating_count[$k]++;
        // }
        // $user_criteria_rating[0] = (($user_criteria_rating[0] * ($user_criteria_rating_count[0] - 1)) + $_POST['environment']) / $user_criteria_rating_count[0];
        // $user_criteria_rating[1] = (($user_criteria_rating[1] * ($user_criteria_rating_count[1] - 1)) + $_POST['quality']) / $user_criteria_rating_count[1];
        // $user_criteria_rating[2] = (($user_criteria_rating[2] * ($user_criteria_rating_count[2] - 1)) + $_POST['service']) / $user_criteria_rating_count[2];
        // $user_criteria_rating[3] = (($user_criteria_rating[3] * ($user_criteria_rating_count[3] - 1)) + $_POST['price']) / $user_criteria_rating_count[3];
        // $user_criteria_rating[4] = (($user_criteria_rating[4] * ($user_criteria_rating_count[4] - 1)) + $_POST['expatready']) / $user_criteria_rating_count[4];

        // $user_rating = ($user_criteria_rating[0] + $user_criteria_rating[1] + $user_criteria_rating[2] + $user_criteria_rating[3] + $user_criteria_rating[4]) / 5;

        // $user_criteria_rating = implode(',', $user_criteria_rating);
        // $user_criteria_rating_count = implode(',', $user_criteria_rating_count);

        // $sql = "UPDATE `bak_jreviews_listing_totals`
        //     SET `user_rating` = '" . $user_rating . "', `user_criteria_rating` = '" . $user_criteria_rating . "', `user_criteria_rating_count` = '" . $user_criteria_rating_count . "', `user_comment_count` = '" . $user_rating_count . "', user_rating_count = '" . $user_rating_count . "'
        //     WHERE `bak_jreviews_listing_totals`.`listing_id` = " . $_POST['place_id'] . " AND `bak_jreviews_listing_totals`.`extension` = 'com_content';";
        // $conn->query($sql);

        echo json_encode(array('success' => true), JSON_UNESCAPED_UNICODE);
        break;
    case "description":
        $id = $_GET['id'];
        $page = file_get_html('http://www.tianjinexpats.com/article/?id=' . $id);

        $page = preg_replace('<<link href="/templates/rt_cerulean/css-compiled/master-bc356b2d257df99b5110c5facdec2857.css" rel="stylesheet" type="text/css" />>', '', $page);
        preg_match('#<div class="jrListingFulltext.*?<div class="socialBookmarksVertical">#si', $page, $matches, PREG_OFFSET_CAPTURE);
        preg_match('#<head.*?</head>#si', $page, $head, PREG_OFFSET_CAPTURE);

        $html = ($head{0}) {0} . ($matches{0}) {0};

        echo $html;
        break;
    case "title":
        $sql = "SELECT title FROM bak_content WHERE id = " . $_GET['id'];
        $title = "";
        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $title = $row['title'];
        }
        echo json_encode(array('success' => true, 'title' => $title), JSON_UNESCAPED_UNICODE);
        break;
    case 'classifieds':
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }

        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_jreviews_content` as jc
        LEFT JOIN `bak_content` as c ON jc.contentid = c.id WHERE jr_typeclas LIKE '*" . $_GET['type'] . "*' AND state = 1
        ORDER BY `contentid` DESC
        LIMIT " . $page . ", 20";
        $ret = array();
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['id'] = $row['contentid'];
            $tmp['title'] = $row['title'];
            $tmp['date'] = date('D, d M Y', strtotime($row['created']));
            $tmp['img'] = getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
        break;
    case 'classified':
        $sql = "SELECT *
        FROM `bak_jreviews_content` as jc
        LEFT JOIN `bak_content` as c ON jc.contentid = c.id
        WHERE c.id = " . $_GET['id'];
        $result = $conn->query($sql);
        $ret = [];
        while ($row = $result->fetch_assoc()) {
            $ret['wechat'] = $row['jr_wechatci'];
            $ret['email'] = $row['jr_emailci'];
            $ret['tel'] = $row['jr_telephoneinf'];
            $ret['name'] = $row['jr_name'];
            $ret['web'] = $row['jr_web'];
            $ret['desc'] = $row['introtext'];
            $ret['title'] = $row['title'];
            $ret['date'] = date('D, d M Y', strtotime($row['created']));
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
        break;
    case 'post_classified':
        $rest_json = file_get_contents("php://input"); //Text Formatation
        $_POST = json_decode($rest_json, true);
        //echo $_POST;

        //$arrayDistrict = array('*beichen*', '*tanggu*', '*country-side*', '*delivery-online*', '*dongli*', '*hebei*', '*hedong*', '*he-ping*', '*hexi*', '*hongqiao*', '*jinan*', '*nankai*', '*other-cities*', '*xiqing*');
        //$arrayType = array('*appartment-for-rent*', '*friendship-language-sports-partner*', '*looking-for-a-job*', '*job-offer*', '*bar*food*', '*second-hand-sales*');
        $district = $_POST['district'];
        $type = $_POST['type'];
        $ip = ip2long($_SERVER['REMOTE_ADDR'] ?: ($_SERVER['HTTP_X_FORWARDED_FOR'] ?: $_SERVER['HTTP_CLIENT_IP']));
        $vip = '*no-normal-free-listing*';
        if ($_POST['vip'] == true) {
            $vip = '*yes-paying-service*';
        }

        $userId = createUser($conn); // Get id of poster

        $catid = 227; // ?

        $alias = str_replace(' ', '-', $_POST['title']); // Convert title
        $sql = "INSERT INTO `bak_content` (`title`,`alias`, `introtext`, `created_by`, `created`, `catid`, `access` )
            VALUES ( '" . $_POST['title'] . "', '" . $alias . "' , '" . $_POST['description'] . "', '" . $userId . "', NOW() , '" . $catid . "', 1)"; // Insert bak_content
        $conn->query($sql);
        $cid = $conn->insert_id; // Get Id created for next insert

        $Insert_bak_jreviews_content = "INSERT INTO `bak_jreviews_content` (`contentid`, `jr_emailci`, `jr_district`, `jr_name`, `jr_wechatci`,`jr_typeclas`, `jr_telephoneinf`, `jr_title`, `ipaddress`, `jr_iwantaviplisting` )
            VALUES ('" . $cid . "', '" . $_POST['email'] . "', '" . $district . "', '" . $_POST['name'] . "', '" . $_POST['wechat'] . "', '" . $type . "', '" . $_POST['telephone'] . "', '" . $_POST['title'] . "', '" . $ip . "', '" . $vip . "')"; // Insert bak_content
        $conn->query($Insert_bak_jreviews_content);
        echo json_encode(array('success' => true));
        break;

    case 'init':
        $sql = "SELECT DISTINCT jr_district
            FROM bak_jreviews_content
            ORDER BY jr_district";
        $sqlTypeclas = "SELECT DISTINCT jr_typeclas
            FROM bak_jreviews_content
            ORDER BY jr_typeclas";

        $ret = array();
        $typeclas = array();

        $result = $conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            if ($row['jr_district'] != '') {
                array_push($ret, $row['jr_district']);
            }
        }

        $result = $conn->query($sqlTypeclas);
        while ($row = $result->fetch_assoc()) {
            if ($row['jr_typeclas'] != '') {
                array_push($typeclas, $row['jr_typeclas']);
            }
        }

        echo json_encode(array('success' => true, 'obj' => $ret, 'typeclas' => $typeclas), JSON_UNESCAPED_UNICODE);

        break;

    case 'user':
        $uid = getUserUID($conn);
        $sql = "SELECT * FROM `bak_users` WHERE `id` = " . $uid;
        $result = $conn->query($sql);
        $ret = [];
        while ($row = $result->fetch_assoc()) {
            $ret['uid'] = $row['id'];
            $ret['email'] = $row['email'];
            $ret['name'] = $row['username'];
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
        break;
    case 'save_user':
        $rest_json = file_get_contents("php://input");
        $_POST = json_decode($rest_json, true);

        define('_JEXEC', 1);
        define('JPATH_BASE', '.');
        define('DS', DIRECTORY_SEPARATOR);

        require_once 'includes/defines.php';
        require_once 'includes/framework.php';

        $mainframe = &JFactory::getApplication('site');
        $mainframe->initialise();

        if ($_POST['password'] != '') {
            jimport('joomla.user.helper');
            $salt = JUserHelper::genRandomPassword(32);
            $crypt = JUserHelper::getCryptedPassword($_POST['password'], $salt);
            $password = $crypt . ':' . $salt;
            $sql = "UPDATE `bak_users` SET `password` = '" . $password . "' WHERE `bak_users`.`id` = " . $_POST['id'];
            $conn->query($sql);
        }

        $sql = "UPDATE `bak_users` SET `email` = '" . $_POST['email'] . "' , `username` = '" . $_POST['name'] . "', `name` = '" . $_POST['name'] . "' WHERE `bak_users`.`id` = " . $_POST['id'];
        $conn->query($sql);
        echo json_encode(array('success' => true, 'message' => 'Ok'));
        break;
    case 'post_classified':
        $rest_json = file_get_contents("php://input"); //Text Formatation
        $_POST = json_decode($rest_json, true);

        $arrayDistrict = array('*beichen*', '*tanggu*', '*country-side*', '*delivery-online*', '*dongli*', '*hebei*', '*hedong*', '*he-ping*', '*hexi*', '*hongqiao*', '*jinan*', '*nankai*', '*other-cities*', '*xiqing*');
        $arrayType = array('*appartment-for-rent*', '*friendship-language-sports-partner*', '*looking-for-a-job*', '*job-offer*', '*bar*food*', '*second-hand-sales*');
        $district = $arrayDistrict[$_POST['district']];
        $type = $arrayType[$_POST['type']];
        $ip = ip2long($_SERVER['REMOTE_ADDR'] ?: ($_SERVER['HTTP_X_FORWARDED_FOR'] ?: $_SERVER['HTTP_CLIENT_IP'])); //Convert IP
        $vip = '*no-normal-free-listing*';
        if ($_POST['vip'] == true) {
            $vip = '*yes-paying-service*';
        }

        $userId = getUserUID($conn); // Get id of poster
        $catid = 227;
        $alias = str_replace(' ', '-', $_POST['title']); // Convert title
        $sql = "INSERT INTO `bak_content` (`title`,`alias`, `introtext`, `fulltext`, `images`, `urls`, `attribs`, `metadesc`, `metakey`, `metadata`, `language`, `xreference`, `fakehits`, `appview`, `created_by`, `modified`, `created`, `catid`, `access` )
            VALUES ( '" . $_POST['title'] . "', '" . $alias . "' , '" . $_POST['description'] . "', '" . $_POST['description'] . "', '', '', '', '', '', '', '', '', 0, 0, '" . $userId . "', NOW(), NOW() , '" . $catid . "', 1)"; // Insert bak_content
        $conn->query($sql);
        $cid = $conn->insert_id; // Get Id created for next insert

        break;
    default:
        # code...
        echo json_encode(array('success' => false, 'message' => 'no action'));
        break;
}

$conn->close();
