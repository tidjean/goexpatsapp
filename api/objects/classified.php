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
        LEFT JOIN `bak_content` as c ON jc.contentid = c.id WHERE jr_typeclas LIKE '*" . $_GET['type'] . "*' AND state = 1
        ORDER BY `contentid` DESC
        LIMIT " . $page . ", 20";
        $ret = array();
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['id'] = $row['contentid'];
            $tmp['title'] = $row['title'];
            $tmp['date'] = date('D, d M Y', strtotime($row['created']));
            $tmp['img'] = $this->getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
    }

    public function get()
    {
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
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
    }

    public function init()
    {
        $sql = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE `fieldid` = 13 ORDER BY `text` ASC";

        $sqlTypeclas = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE `fieldid` = 23 ORDER BY `text` ASC";

        $ret = array();
        $typeclas = array();

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            if ($row['text'] != '') {
                array_push($ret, $row['text']);
            }
        }

        $result = $this->conn->query($sqlTypeclas);
        while ($row = $result->fetch_assoc()) {
            if ($row['text'] != '') {
                array_push($typeclas, $row['text']);
            }
        }
        echo json_encode(array('success' => true, 'obj' => $ret, 'typeclas' => $typeclas), JSON_UNESCAPED_UNICODE);
    }

    public function post()
    {
        $sql = "SELECT value FROM `bak_jreviews_fieldoptions` WHERE `text` LIKE '" . $_POST['district']. "' ORDER BY `fieldid` ASC";
        $result = $this->conn->query($sql);
        $district = '*' . $result->fetch_assoc()['value'] . '*';
        


        $sql = "SELECT value FROM `bak_jreviews_fieldoptions` WHERE `text` LIKE '" . $_POST['type']. "' ORDER BY `fieldid` ASC";
        $result = $this->conn->query($sql);
        $type = '*' . $result->fetch_assoc()['value'] . '*';
        

        $ip = ip2long($_SERVER['REMOTE_ADDR'] ?: ($_SERVER['HTTP_X_FORWARDED_FOR'] ?: $_SERVER['HTTP_CLIENT_IP']));
        $vip = '*no-normal-free-listing*';
        if ($_POST['vip'] == true) {
            $vip = '*yes-paying-service*';
        }

        $userId = $this->getUserUID($conn); // Get id of poster

        $catid = 227;

        $alias = str_replace(' ', '-', $_POST['title']); // Convert title

        $sql = "INSERT INTO `bak_content` (`title`,`alias`, `introtext`, `fulltext`, `images`, `urls`, `attribs`, `metadesc`, `metakey`, `metadata`, `language`, `xreference`, `fakehits`, `appview`, `created_by`, `modified`, `created`, `catid`, `access` )
            VALUES ( '" . $_POST['title'] . "', '" . $alias . "' , '" . $_POST['description'] . "', '" . $_POST['description'] . "', '', '', '', '', '', '', '', '', 0, 0, '" . $userId . "', NOW(), NOW() , '" . $catid . "', 1)"; // Insert bak_content
        $this->conn->query($sql);
        // var_dump($sql);die();

        $cid = $conn->insert_id; // Get Id created for next insert

        $Insert_bak_jreviews_content = "INSERT INTO `bak_jreviews_content` (`contentid`, `jr_emailci`, `jr_district`, `jr_name`, `jr_wechatci`,`jr_typeclas`, `jr_telephoneinf`, `jr_title`, `ipaddress`, `jr_iwantaviplisting` )
            VALUES ('" . $cid . "', '" . $_POST['email'] . "', '" . $district . "', '" . $_POST['name'] . "', '" . $_POST['wechat'] . "', '" . $type . "', '" . $_POST['telephone'] . "', '" . $_POST['title'] . "', '" . $ip . "', '" . $vip . "')"; // Insert bak_content
        $this->conn->query($Insert_bak_jreviews_content);
        echo json_encode(array('success' => true));
    }
}
