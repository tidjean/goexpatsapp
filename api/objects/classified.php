<?php
class Classified extends DefaultClass
{
    public function getAll()
    {
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }

        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_jreviews_content` as jc
        LEFT JOIN `bak_content` as c ON jc.contentid = c.id
        WHERE jr_typeclas LIKE '*" . $_GET['type'] . "*' AND state = 1 AND access = 1
        ORDER BY `contentid` DESC
        LIMIT " . $page . ", 20";
        $ret = array();
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = $this->parseAll($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
    }

    public function parseAll($row)
    {
        $tmp = array();
        $tmp['id'] = $row['contentid'];
        $tmp['title'] = $row['title'];
        $tmp['date'] = date('D, d M Y', strtotime($row['created']));
        $tmp['img'] = $this->getImage($row);
        $tmp['introtext'] = strip_tags($row['introtext']);
        $tmp['introtext'] = mb_substr($tmp['introtext'], 0, 80) . " ...";
        $tmp['userid'] = $row['userid'];

        if ($row['created_by'] == 0) {
            $tmp['name'] = $row['created_by_alias'];
            $tmp['userImg'] = '/pictures/menu/account.png';
        } else {
            $user = new JUser($row['created_by']);
            $tmp['name'] = $user->name;
            if (file_exists($this->basePath . $this->imagePath . 'profile/' . $row['created_by'] . '.png')) {
                $tmp['userImg'] = $this->urlApi . $this->imagePath . 'profile/' . $row['created_by'] . '.png';
            } else {
                $tmp['userImg'] = '/pictures/menu/account.png';
            }
        }
        return $tmp;
    }

    public function get()
    {
        $userId = $this->getUserUID();

        $sql = "SELECT *
        FROM `bak_jreviews_content` as jc
        LEFT JOIN `bak_content` as c ON jc.contentid = c.id
        WHERE c.id = " . $_GET['id'];
        $result = $this->conn->query($sql);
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
            $ret['owner'] = ($userId == $ret['created_by'] && $userId != 0);
        }

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'] . "  AND published = 1";
        $result = $this->conn->query($sql);
        $ret['pictures'] = array();
        while ($row = $result->fetch_assoc()) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }
        if (count($ret['pictures']) == 0) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . 'defaultImage3.jpg';
        }

        //get the comments
        $ret['comments'] = array();
        $sql = "SELECT * FROM `bak_jreviews_comments` WHERE `pid` = " . $_GET['id'] . " ORDER BY `id` DESC ";
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['name'] = $row['name'];
            $tmp['title'] = $row['title'];
            $tmp['comment'] = $row['comments'];
            if (file_exists($this->basePath . $this->imagePath . 'profile/' . $row['userid'] . '.png')) {
                $tmp['userImg'] = $this->urlApi . $this->imagePath . 'profile/' . $row['userid'] . '.png';
            } else {
                $tmp['userImg'] = '/pictures/menu/account.png';
            }
            $ret['comments'][] = $tmp;
        }

        //get the related entry
        $ret['relatedEntries'] = $this->getRelatedEntries($_GET['id']);

        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
    }

    public function init()
    {
        $sql = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE `fieldid` = 13 ORDER BY `text` ASC";

        $sqlTypeclass = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE `fieldid` = 23 ORDER BY `text` ASC";

        $ret = array();
        $typeclass = array();

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            if ($row['text'] != '') {
                array_push($ret, $row['text']);
            }
        }

        $result = $this->conn->query($sqlTypeclass);
        while ($row = $result->fetch_assoc()) {
            if ($row['text'] != '') {
                array_push($typeclass, $row['text']);
            }
        }
        echo json_encode(array('success' => true, 'obj' => $ret, 'typeclass' => $typeclass), JSON_UNESCAPED_UNICODE);
    }

    public function post()
    {
        $sql = "SELECT value FROM `bak_jreviews_fieldoptions` WHERE `text` LIKE '" . $_POST['district'] . "' ORDER BY `fieldid` ASC";
        $result = $this->conn->query($sql);
        $district = '*' . $result->fetch_assoc()['value'] . '*';

        $sql = "SELECT value FROM `bak_jreviews_fieldoptions` WHERE `text` LIKE '" . $_POST['type'] . "' ORDER BY `fieldid` ASC";
        $result = $this->conn->query($sql);
        $type = '*' . $result->fetch_assoc()['value'] . '*';

        $ip = ip2long($_SERVER['REMOTE_ADDR'] ?: ($_SERVER['HTTP_X_FORWARDED_FOR'] ?: $_SERVER['HTTP_CLIENT_IP']));
        $vip = '*no-normal-free-listing*';
        if ($_POST['vip'] == true) {
            $vip = '*yes-paying-service*';
        }

        $userId = $this->getUserUID($conn); // Get id of poster

        $catid = 227;

        $aliasTitle = preg_replace('/[^A-Za-z0-9\-]/', '', str_replace(' ', '-', $_POST['title'])); // Convert title

        if ($userId == 0) {
            $alias = $_POST['alias'];
            $email = '';
        } else {
            $alias = '';
            $user = new JUser($userId);
            $email = $user->email;
        }

        $sql = "INSERT INTO `bak_content` (`title`, `created_by_alias`, `alias`, `introtext`, `fulltext`, `images`, `urls`, `attribs`, `metadesc`, `metakey`, `metadata`, `language`, `xreference`, `fakehits`, `appview`, `created_by`, `publish_up`, `created`, `catid`, `access`, `publish_down` )
            VALUES ( '" . $_POST['title'] . "', '" . $alias . "', '" . $aliasTitle . "', '" . $_POST['description'] . "', '" . $_POST['description'] . "', '', '', '', '', '', '', '', '', 0, 0, '" . $userId . "', NOW(), NOW() , '" . $catid . "', 1, '0000-00-00 00:00:00')"; // Insert bak_content
        // var_dump($sql);die();
        $this->conn->query($sql);
        if ($this->conn->error != '') {
            echo json_encode(array('success' => false, 'message' => 'Insert content error: ' . $this->conn->error));
        } else {
            $cid = $this->conn->insert_id; // Get Id created for next insert

            $Insert_bak_jreviews_content = "INSERT INTO `bak_jreviews_content` (`contentid`, `email`, `jr_email`, `jr_emailci`,  `jr_district`, `jr_name`, `jr_wechatci`, `jr_typeclas`, `jr_telephoneinf`, `jr_title`, `ipaddress`, `jr_iwantaviplisting`, `listing_note`, `metadesc`, `jr_englishaddress`, `jr_localaddress`, `jr_telephone`, `jr_longitude`, `jr_latitude`, `jr_wechat`, `jr_websiteurl`, `jr_description`, `jr_localname`, `jr_englishname`, `jr_pinyinname`, `jr_keywords`, `jr_drinktype`, `jr_arealist`, `jr_area`, `jr_web`, `jr_eventname`, `jr_eventlocation`, `jr_eventarea`, `jr_timestart`, `jr_timeend`, `jr_multidayevent`, `jr_securitycheck`, `jr_businesstype`, `jr_residencetype`, `jr_studytype`, `jr_caretype`, `jr_status`, `jr_services`, `jr_selling`, `jr_sport`, `jr_tourismtype`, `jr_culturalinterest`,  `jr_othertypeofbusiness`, `jr_eventprice`)
            VALUES ('" . $cid . "', '" . $email . "', '" . $_POST['email'] . "', '" . $_POST['email'] . "', '" . $district . "', '" . $_POST['name'] . "', '" . $_POST['wechat'] . "', '" . $type . "', '" . $_POST['telephone'] . "', '" . $_POST['title'] . "', '" . $ip . "', '" . $vip . "', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '')";

            $this->conn->query($Insert_bak_jreviews_content);
            if ($this->conn->error != '') {
                echo json_encode(array('success' => false, 'message' => 'Insert details\' content error: ' . $this->conn->error));
                $sql = "DELETE FROM `bak_content` WHERE `bak_content`.`id` = " . $cid;
                $this->conn->query($sql);
            } else {
                echo json_encode(array('success' => true));
            }
        }
    }
}
