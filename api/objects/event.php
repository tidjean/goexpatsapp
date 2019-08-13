<?php
class Event extends DefaultClass
{
    public function getAll()
    {
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = 'SELECT * FROM bak_jreviews_content as jc
            LEFT JOIN bak_content as c ON jc.contentid = c.id
            LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
            WHERE c.catid = 228 AND state = 1 AND access = 1 AND ((jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW()))';
        $sql .= ' ORDER BY jc.jr_endday , jc.jr_eventday ASC';
        // LIMIT ' . $page . ', 20';

        $ret = array();
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = $this->parseAll($row);
            $ret[] = $tmp;
        }

        echo json_encode(
            array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function parseAll($row)
    {
        $tmp = array();
        // var_dump($row);die();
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
        $tmp['img'] = $this->getImage($row);
        return $tmp;
    }

    public function get()
    {
        $userId = $this->getUserUID();

        $sql = "SELECT * FROM bak_jreviews_content as jc
                LEFT JOIN bak_content as c ON jc.contentid = c.id
                WHERE c.`id` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        $ret = array();
        $ret['location'] = array();
        while ($row = $result->fetch_assoc()) {
            $this->hitpp($_GET['id'], $row['hits'], $row['fakehits']);

            $ret = array();
            $ret['start'] = date('D, d M Y', strtotime($row['jr_eventday']));
            $ret['wday'] = date('l', strtotime($row['jr_eventday']));
            $ret['month'] = date('F', strtotime($row['jr_eventday']));
            $ret['day'] = date('j', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $ret['start'] .= ' at ' . $row['jr_timestart'];
                $ret['time'] = $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $ret['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $ret['end'] .= ' at ' . $row['jr_timeend'];
                    $ret['time'] .= " - " . $row['jr_timeend'];
                }
            } else {
                $ret['end'] = '';
            }
            $ret['title'] = $row['title'];
            $ret['id'] = $row['id'];

            $ret['readmoreWechat'] = false;
            if ($row['jr_wechatad'] != '') {
                $ret['readmore'] = false;
                $ret['readmoreWechat'] = $row['jr_wechatad'];
            }
            if ($row['jr_minidesc'] != '') {
                if ($row['jr_minidesc'] != $row['introtext']) {
                    if (!$row['jr_wechatad']) {
                        $ret['readmore'] = true;
                    }
                } else {
                    $ret['readmore'] = false;
                }
                $ret['introtext'] = $row['jr_minidesc'];
            } else {
                $ret['introtext'] = strip_tags($row['introtext']);
                $ret['introtext'] = preg_replace('/\s\s+/', '----', $ret['introtext']);
                $ret['introtext'] = str_replace('----', ' ', $ret['introtext']);
                $ret['readmore'] = false;
                if ($ret['introtext'] != '' && strlen($ret['introtext']) > 200 && !$row['jr_wechatad']) {
                    $ret['introtext'] = mb_substr($ret['introtext'], 0, 200) . " ...";
                    $ret['readmore'] = true;
                }
            }
            $ret['location']['id'] = str_replace('*', '', $row['jr_eventlocation']);
            $ret['contact_name'] = $row['jr_name'];
            $ret['contact_wechat'] = $row['jr_wechatci'];
            $ret['contact_email'] = $row['jr_emailci'];
            $ret['contact_tel'] = $row['jr_telephoneinf'];
            $ret['contact_web'] = $row['jr_web'];
            $ret['price'] = $row['jr_eventprice'];
            $ret['owner'] = ($userId == $row['created_by'] && $userId != 0);
        }

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'] . " AND published = 1 ORDER BY ordering ASC";
        $result = $this->conn->query($sql);
        $ret['pictures'] = array();
        while ($row = $result->fetch_assoc()) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }
        if (count($ret['pictures']) == 0) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . 'defaultImage2.jpg';
        }

        //get the VEnue infos
        $sql = "SELECT * FROM bak_jreviews_content as jc
                 LEFT JOIN bak_content as c ON jc.contentid = c.id
                 LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
                 WHERE c.`id` = " . $ret['location']['id'];
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $ret['location']['name'] = $row['title'];
            $ret['location']['didi'] = $row['jr_localaddress'];
            $ret['location']['address'] = $row['jr_englishaddress'] . '(' . $row['jr_localaddress'] . ')';
            $ret['location']['jr_longitude'] = $row['jr_longitude'];
            $ret['location']['jr_latitude'] = $row['jr_latitude'];
        }

        //get if ticket are available for selling
        $ret['tickets'] = [];
        $sql = "SELECT * FROM `bak_we_ticket_matrice` WHERE `fixed_date_expiration` >= NOW() AND `ticket_type` = 'sell' AND `related_entry` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $sql = "SELECT COUNT(ticketid) as count FROM `bak_we_ticket_ticket` WHERE `matrix_id` = " . $row['ticketid'];
            $result_sub = $this->conn->query($sql);
            $count = $result_sub->fetch_assoc();
            $left = $row['ticket_qttperuser'] - $count['count'];
            $row['nb'] = 1;
            $row['left'] = $left;
            $ret['ticket'] = $row;
            $ret['tickets'][] = $row;
        }

        //get the voucher
        $voucher = array();
        if ($userId > 0) {
            $ticket = new Ticket();
            $ticket->populate();

            $sql = "SELECT t.ticketid, m.title_ticket FROM bak_we_ticket_ticket AS  t
            JOIN bak_we_ticket_matrice AS m ON t.matrix_id = m.ticketid
            WHERE t.userid = " . $userId . " AND m.related_entry = " . $_GET['id'] . ' AND t.expiry >= NOW() AND t.status != 0';
            $result = $this->conn->query($sql);
            while ($row = $result->fetch_assoc()) {
                $tmp = array();
                $tmp['id'] = $row['ticketid'];
                $tmp['title'] = $row['title_ticket'];
                $voucher[] = $tmp;
            }
        }
        $ret['voucher'] = $voucher;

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

        //get the people plan to go
        $db = JFactory::getDbo();
        $query = $db->getQuery(true);

        $query->select($db->quoteName(array('u.name', 'e.uid')));
        $query->from($db->quoteName('#__going_event', 'e'));
        $query->join('LEFT', $db->quoteName('#__users', 'u') . ' ON (' . $db->quoteName('e.uid') . ' = ' . $db->quoteName('u.id') . ')');
        $conditions = array();
        $conditions[] = $db->quoteName('e.lid') . ' = ' . $_GET['id'];
        $conditions[] = $db->quoteName('e.uid') . ' != 1';

        $query->where($conditions);
        $db->setQuery($query);
        $res = $db->loadAssocList();

        $ret['IUserComming'] = false;
        $ret['userComming'] = array();
        foreach ($res as $k => $r) {
            // var_dump($res[$k]['name']);
            if ($res[$k]['name'] == null) {
                unset($res[$k]);
            } else {
                if ($userId != 0 && $userId == $r['uid']) {
                    $ret['IUserComming'] = true;
                }

                if (file_exists($this->basePath . $this->imagePath . 'profile/' . $r['uid'] . '.png')) {
                    $res[$k]['userImg'] = $this->urlApi . $this->imagePath . 'profile/' . $r['uid'] . '.png';
                } else {
                    $res[$k]['userImg'] = '/pictures/menu/account.png';
                }
                $ret['userComming'][] = $res[$k];
            }
        }

        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function planningGO()
    {
        $db = JFactory::getDbo();
        $data = new stdClass();
        $data->lid = $_GET['id'];
        $data->uid = $_GET['uid'];
        var_dump($data);
        $result = JFactory::getDbo()->insertObject('#__going_event', $data);
        var_dump($result);
    }

    public function planningGoClean()
    {
        $db = JFactory::getDbo();
        $query = $db->getQuery(true);

        $query->delete($db->quoteName('#__going_event'));
        $query->where($db->quoteName('lid') . ' = ' . $_GET['id']);

        $db->setQuery($query);
        $result = $db->execute();

        echo json_encode(array('success' => true, 'message' => 'OK'), JSON_UNESCAPED_UNICODE);

    }
}
