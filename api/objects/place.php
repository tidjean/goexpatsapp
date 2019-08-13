<?php
class Place extends DefaultClass
{
    public function getAll()
    {
        $db = JFactory::getDbo();
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $ret = array();
        $sql = "SELECT *
            FROM `bak_jreviews_content` as jc
            LEFT JOIN `bak_content` as c ON jc.contentid = c.id
            LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
            WHERE state = 1 AND access = 1";

        if ($_GET["tag"] == 49 || !isset($_GET['tag'])) {
            $tags = $this->getMainTags(49);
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
            $tagsColumns = $this->getTagsColumns();
            foreach ($tagsColumns as $columns) {
                $sql .= " OR " . $columns . " like '%*" . $_GET["tag"] . "*%'";
            }
            $sql .= ")";
        }

        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 10;
        $sql .= " ORDER BY jc.featured DESC, r.user_rating_rank DESC, r.user_rating_count DESC
                    LIMIT " . $page . ", 10";
        $result = $this->conn->query($sql);
        $results = array();
        while ($row = $result->fetch_assoc()) {
            $tmp = $this->parseAll($row);
            $ret[] = $tmp;
        }

        //get tags
        if (isset($_GET['tag'])) {
            $pid = $_GET['tag'];
        } else {
            $pid = 49;
        }
        if ($pid == 49) {
            $tags = $this->getMainTags($pid);
        } else {
            $tags = $this->getSubTags($pid);
        }

        //votes system
        if (isset($_GET['tag'])) {
            $query = $db->getQuery(true)
                ->select($db->quoteName(array('title', 'id')))
                ->from($db->quoteName('#__votes_master'))
                ->where($db->quoteName('category_id') . ' LIKE ' . $db->quote($_GET['tag']), 'AND')
                ->where($db->quoteName('state') . ' =  1');
            $db->setQuery($query);
            $master = $db->loadObjectList();

            if (count($master) > 0) {
                $master = $master[0];
                $userId = $this->getUserUID();

                $query = $db->getQuery(true)
                    ->select($db->quoteName(array('listing_id', 'id')))
                    ->from($db->quoteName('#__votes_user'))
                    ->where($db->quoteName('user') . ' = ' . $db->quote($userId), 'AND')
                    ->where($db->quoteName('master_id') . '=' . $db->quote($master->id), 'AND')
                    ->where($db->quoteName('state') . ' =  1');
                $db->setQuery($query);
                $myvote = $db->loadObjectList();
                $master->myvote = $myvote[0];
            }
        } else {
            $master = array();
        }

        echo json_encode(
            array('success' => true, 'obj' => $this->utf8ize($ret), 'options' => array(
                'tags' => $tags, 'votes' => $master,
            )), JSON_UNESCAPED_UNICODE);
    }

    public function parseAll($row)
    {
        $tmp = array();
        $tmp['title'] = $row['title'];
        $tmp['id'] = $row['id'];
        $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2; //substr($row['user_rating'],0,3);
        $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
        $tmp['img'] = $this->getImage($row);
        $tmp['jr_longitude'] = $row['jr_longitude'];
        $tmp['jr_latitude'] = $row['jr_latitude'];
        return $tmp;
    }

    public function get()
    {
        $db = JFactory::getDbo();

        $sql = "SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.`id` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        $ret = array();

        while ($row = $result->fetch_assoc()) {
            //get the tags
            $listTags = array();
            $tagsColumns = $this->getTagsColumns();
            foreach ($tagsColumns as $column) {
                $tmp = explode('*', $row[$column]);
                foreach ($tmp as $t) {
                    if ($t != '') {
                        $listTags[] = "'" . $t . "'";
                    }
                }

            }

            //tags
            $listTags = implode(',', $listTags);
            $row['tags'] = array();
            $idsTags = array();
            if ($listTags) {
                $sql = "SELECT `text`, `value` FROM `bak_jreviews_fieldoptions` WHERE `value` in (" . $listTags . ")";
                $result2 = $this->conn->query($sql);
                while ($row2 = $result2->fetch_assoc()) {
                    $row['tags'][] = $row2;
                    $idsTags[] = $row2['id'];
                }
            }

            //user rating
            $this->hitpp($_GET['id'], $row['hits'], $row['fakehits']);
            $row['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2; //substr($row['user_rating'],0,3);
            $row['user_rating'] = substr($row['user_rating'], 0, 3);

            // $row['desc'] = $row['introtext'];
            $row['readmoreWechat'] = false;
            if ($row['jr_wechatad'] != '') {
                $row['readmore'] = false;
                $row['readmoreWechat'] = $row['jr_wechatad'];
            }
            if ($row['jr_minidesc'] != '') {
                if ($row['jr_minidesc'] != $row['introtext']) {
                    if (!$row['jr_wechatad']) {
                        $row['readmore'] = true;
                    }
                } else {
                    $row['readmore'] = false;
                }
                $row['introtext'] = $row['jr_minidesc'];
            } else {
                $row['introtext'] = strip_tags($row['introtext']);
                $row['introtext'] = preg_replace('/\s\s+/', '----', $row['introtext']);
                $row['introtext'] = str_replace('----', ' ', $row['introtext']);
                $row['readmore'] = false;
                if ($row['introtext'] != '' && strlen($row['introtext']) > 200 && !$row['jr_wechatad']) {
                    $row['introtext'] = mb_substr($row['introtext'], 0, 200) . " ...";
                    $row['readmore'] = true;
                }
            }

            $ret = $row;
        }

        //get the district
        $sql = "SELECT * FROM `bak_jreviews_fieldoptions` WHERE value LIKE '" . str_replace('*', '', $ret['jr_district']) . "'";
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $ret['district'] = $row['text'];
        }

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'] . " AND published = 1 ORDER BY ordering ASC";
        $result = $this->conn->query($sql);
        $ret['pictures'] = array();

        while ($row = $result->fetch_assoc()) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }
        if (count($ret['pictures']) == 0) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . 'defaultImage.jpg';
        }

        //get the reviews
        $userId = $this->getUserUID();
        $sql = "SELECT r.id as id, c.title as title , r.comments as comments, r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid, r.rating, c.created, c.images
        FROM `bak_jreviews_comments` as r
        JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        WHERE r.pid = " . $_GET['id'] . " AND r.published = 1
        ORDER BY r.created DESC";
        $result = $this->conn->query($sql);
        $ret['reviews'] = array();
        $reviewed = false;

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['rating'] = substr($row['rating'], 0, 3);
            $tmp['rating_png'] = round($row['rating'] * 2, 0) / 2;
            $tmp['created'] = date('d/m/Y', strtotime(substr($row['created'], 0, 10)));
            $tmp['title'] = $row['title'];
            $tmp['comments'] = strip_tags($row['comments']);

            //get the name to display
            if ($row['userid'] == 0) {
                $tmp['name'] = $row['nameAuthor'];
                $tmp['userImg'] = '/pictures/menu/account.png';
                $tmp['userid'] = $row['userid'] . '---';
            } else {
                $user = new JUser($row['userid']);
                $tmp['name'] = $user->name;
                if ($tmp['name'] == null) {
                    $tmp['name'] = $row['nameAuthor'];
                }
                $tmp['userid'] = $row['userid'];
                if (file_exists($this->basePath . $this->imagePath . 'profile/' . $row['userid'] . '.png')) {
                    $tmp['userImg'] = $this->urlApi . 'images/profile/' . $row['userid'] . '.png';
                } else {
                    $tmp['userImg'] = '/pictures/menu/account.png';
                }
            }

            $tmp['titleReview'] = $row['titleReview'];
            $tmp['idReview'] = $row['contentid'];
            $tmp['imgReview'] = $this->getImage($row);

            // //get the pictures
            $sql = "SELECT * FROM `bak_jreviews_media` WHERE `review_id` = " . $row['id'] . "
            AND published = 1 ORDER BY `main_media` DESC ";
            $resultP = $this->conn->query($sql);
            $tmp['pictures'] = array();
            while ($p = $resultP->fetch_assoc()) {
                $tmp['pictures'][] = $this->urlApi . $this->mediaPath . $p['rel_path'] . $p['filename'] . '.' . $p['file_extension'];
            }

            $ret['reviews'][] = $tmp;
        }
        $ret['reviewed'] = $reviewed;

        //get events
        $eventIds = array();
        $ret['events'] = array();
        $sql = 'SELECT * FROM bak_jreviews_content as jc LEFT JOIN bak_content as c ON jc.contentid = c.id
         LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
         WHERE c.catid = 228 AND state = 1
          AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
          AND jr_eventlocation LIKE "*' . $_GET['id'] . '*"';
        $sql .= ' ORDER BY jc.jr_eventday ASC';
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $eventIds[] = $row['id'];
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
            $ret['events'][] = $tmp;
        }

        //get old events
        $ret['old_events'] = array();
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.catid = 228 AND state = 1
        AND jr_eventday < (NOW()- INTERVAL 1 DAY)
        AND jr_eventlocation LIKE "*' . $_GET['id'] . '*"';
        $sql .= ' ORDER BY jc.jr_eventday DESC LIMIT 0, 10';

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $eventIds[] = $row['id'];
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

            $ret['old_events'][] = $tmp;
        }

        //get the voucher
        $voucher = array();
        if ($userId > 0) {
            $ticket = new Ticket();
            $ticket->populate();

            $sql = "SELECT t.ticketid, m.title_ticket FROM bak_we_ticket_ticket AS  t JOIN bak_we_ticket_matrice AS m ON t.matrix_id = m.ticketid WHERE t.userid = " . $userId . " AND m.related_entry = " . $_GET['id'] . ' AND t.expiry >= NOW() AND t.status != 0';
            if (count($eventIds) > 0) {
                $sql .= " AND (m.related_entry = " . $_GET['id'] . " OR m.related_entry IN (" . implode(",", $eventIds) . "))";
            } else {
                $sql .= " AND m.related_entry = " . $_GET['id'];
            }
            $result = $this->conn->query($sql);
            while ($row = $result->fetch_assoc()) {
                $tmp = array();
                $tmp['id'] = $row['ticketid'];
                $tmp['title'] = $row['title_ticket'];
                $voucher[] = $tmp;
            }
        }

        // test if the user is owner
        $ret['owner'] = ($userId == $ret['created_by'] && $userId != 0);
        $ret['voucher'] = $voucher;

        //get the related entry
        $ret['relatedEntries'] = $this->getRelatedEntries($_GET['id']);

        //get the votes
        $db = JFactory::getDbo();

        $query = $db->getQuery(true)
            ->select($db->quoteName(array('title', 'id')))
            ->from($db->quoteName('#__votes_master'));

        if ($listTags != '') {
            $query->where($db->quoteName('category_id') . ' in (' . $listTags . ')', 'AND');
        }
        $query->where($db->quoteName('state') . ' =  1');
        $db->setQuery($query);
        $masters = $db->loadObjectList();

        foreach ($masters as $k => $m) {

            $userId = $this->getUserUID();

            $query = $db->getQuery(true)
                ->select($db->quoteName(array('listing_id', 'id')))
                ->from($db->quoteName('#__votes_user'))
                ->where($db->quoteName('user') . ' = ' . $db->quote($userId), 'AND')
                ->where($db->quoteName('master_id') . '=' . $db->quote($m->id), 'AND')
                ->where($db->quoteName('state') . ' =  1');
            $db->setQuery($query);
            $myvote = $db->loadObjectList();
            $masters[$k]->myvote = $myvote[0];
        }
        $ret['votes'] = $masters;
        //get the subway
        if ($ret['jr_nearestsubwaystation'] != '') {
            $stations = '';
            $ids = explode("*", $ret['jr_nearestsubwaystation']);
            foreach ($ids as $id) {
                if ($id > 0) {
                    $query = $db->getQuery(true);
                    $query->select($db->quoteName(array('title')));
                    $query->from($db->quoteName('#__content'));
                    $query->where($db->quoteName('id') . ' = "' . $id . '"');
                    $db->setQuery($query);
                    $r = $db->loadRow();
                    if ($stations != '') {
                        $stations .= ', ';
                    }
                    $stations .= $r[0];
                }
            }
            $ret['jr_nearestsubwaystation'] = $stations;
        }
        if ($ret['jr_subwaylines'] != '') {
            $lines = '';
            $ids = explode("*", $ret['jr_subwaylines']);
            foreach ($ids as $id) {
                if ($id > 0) {
                    $query = $db->getQuery(true);
                    $query->select($db->quoteName(array('title')));
                    $query->from($db->quoteName('#__content'));
                    $query->where($db->quoteName('id') . ' = "' . $id . '"');
                    $db->setQuery($query);
                    $r = $db->loadRow();
                    if ($lines != '') {
                        $lines .= ', ';
                    }
                    $lines .= $r[0];
                }
            }
            $ret['jr_subwaylines'] = $lines;
        } else {
            $ret['jr_subwaylines'] = '';
        }
        if ($ret['jr_distancefromsubway'] > 0) {
            if ($ret['jr_distancefromsubway'] < 1000) {
                $ret['jr_distancefromsubway'] .= 'm';
            } else {
                $ret['jr_distancefromsubway'] /= 1000;
                $ret['jr_distancefromsubway'] = round($ret['jr_distancefromsubway'], 1);
                $ret['jr_distancefromsubway'] .= 'Km';
            }
        } else {
            $ret['jr_distancefromsubway'] = '';
        }

        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function getAllReviews()
    {
        $sql = "SELECT r.id as id, c.title as title , r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid, r.rating, c.created, c.images
                FROM `bak_jreviews_comments` as r
                JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
                LEFT JOIN bak_content as c ON jc.contentid = c.id
                WHERE (r.published = 1 AND r.listing_type_id  = 1)
                ORDER BY r.`created` DESC
                LIMIT 40";
        $result = $this->conn->query($sql);
        $ret = array();
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['rating'] = substr($row['rating'], 0, 3);
            $tmp['rating_png'] = round($row['rating'] * 2, 0) / 2;
            $tmp['created'] = date('d/m/Y', strtotime(substr($row['created'], 0, 10)));
            $tmp['title'] = $row['title'];

            //get the name to display
            if ($row['userid'] == 0) {
                $tmp['name'] = $row['nameAuthor'];
                $tmp['userImg'] = '/pictures/menu/account.png';
            } else {
                $user = new JUser($row['userid']);
                $tmp['name'] = $user->name;
                if ($tmp['name'] == null) {
                    $tmp['name'] = $row['nameAuthor'];
                }
                if (file_exists($this->basePath . $this->imagePath . 'profile/' . $row['userid'] . '.png')) {
                    $tmp['userImg'] = $this->urlApi . 'images/profile/' . $row['userid'] . '.png';
                } else {
                    $tmp['userImg'] = '/pictures/menu/account.png';
                }
            }

            $tmp['titleReview'] = $row['titleReview'];
            $tmp['idReview'] = $row['contentid'];
            $tmp['imgReview'] = $this->getImage($row);

            $sql = "SELECT * FROM `bak_jreviews_media` WHERE `review_id` = " . $row['id'] . "
            AND published = 1 ORDER BY `main_media` DESC ";
            $resultP = $this->conn->query($sql);
            $tmp['pictures'] = array();
            while ($p = $resultP->fetch_assoc()) {
                $tmp['pictures'][] = $this->urlApi . $this->mediaPath . $p['rel_path'] . $p['filename'] . '.' . $p['file_extension'];
            }

            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function postReview()
    {
        //$ReviewModel = ClassRegistry::getClass('ReviewModel');

        // curl -H "Content-Type: application/json" -X POST -d '{"title":"title test", "comment":"commentABC", "alias":"test123","place_id":"2931", "environment":"4", "quality":"4", "service":"4", "price":"4", "expatready":"4"}' https://ltj.com/api.php?action=post_review
        // $rest_json = file_get_contents("php://input");
        // $_POST = json_decode($rest_json, true);

        // $userId = $this->getUserUID($conn);
        // if ($userId == 0) {
        //     $aliasName = $_POST['alias'];
        //     $aliasUsername = $_POST['alias'];
        //     $email = '';
        // } else {
        //     $user = new JUser($userId);
        //     $aliasName = $user->name;
        //     $aliasUsername = $user->username;
        //     $email = $user->email;
        // }

        // $average = $_POST['environment'] + $_POST['quality'] + $_POST['service'] + $_POST['price'] + $_POST['expatready'];
        // $average = $average / 5;
        // $average = round($average, 1, PHP_ROUND_HALF_UP);
        // $average = floor($average * 2) / 2;

        // //insert the comment
        // $sql = "INSERT INTO `bak_jreviews_comments` (`id`, `pid`, `listing_type_id`, `mode`, `created`, `userid`, `name`, `username`, `email`, `location`, `title`, `comments`, `author`, `rating`, `published`, `ipaddress`, `posts`, `owner_reply_text`, `owner_reply_created`, `owner_reply_approved`, `owner_reply_note`, `vote_helpful`, `vote_total`, `review_note`, `media_count`, `video_count`, `photo_count`, `audio_count`, `attachment_count`)
        //  VALUES (NULL, '" . $_POST['place_id'] . "', '1', 'com_content', NOW(), '" . $userId . "', '" . $aliasName . "', '" . $aliasUsername . "', '" . $email . "', '', '" . $_POST['title'] . "', '" . $_POST['comment'] . "', '0', '" . $average . "', '0', '127.0.0.1', '0', '', '0000-00-00 00:00:00', '0', '', '0', '0', '', '0', '0', '0', '0', '0');";
        // $this->conn->query($sql);
        // $cid = $this->conn->insert_id;

        // //insert the contact field
        // if ($_POST['contact'] != '') {
        //     $sql = "INSERT INTO `bak_jreviews_review_fields` (`reviewid`,`jr_wechatrev`) VALUES (' " . $cid . "', '" . $_POST['contact'] . "');";
        //     $this->conn->query($sql);
        // }
        // //insert criterias
        // $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
        //  VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '1', '" . $_POST['environment'] . "'); ";
        // $this->conn->query($sql);
        // $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
        //  VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '3', '" . $_POST['quality'] . "'); ";
        // $this->conn->query($sql);
        // $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
        //  VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '4', '" . $_POST['service'] . "'); ";
        // $this->conn->query($sql);
        // $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
        //  VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '5', '" . $_POST['price'] . "'); ";
        // $this->conn->query($sql);
        // $sql = "INSERT INTO `bak_jreviews_review_ratings` (`listing_id`, `review_id`, `extension`, `criteria_id`, `rating`)
        //  VALUES ('" . $_POST['place_id'] . "', '" . $cid . "', 'com_content', '6', '" . $_POST['expatready'] . "'); ";
        // $this->conn->query($sql);

        // // update the total ranking
        // $sql = "SELECT * FROM `bak_jreviews_listing_totals` WHERE `listing_id` = " . $_POST['place_id'] . " AND `bak_jreviews_listing_totals`.`extension` = 'com_content';";
        // $result = $this->conn->query($sql);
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
        // $this->conn->query($sql);

        // echo json_encode(array('success' => true), JSON_UNESCAPED_UNICODE);

        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=recalculateRatingRanks");
        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=rebuildStep1&");
        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=rebuildStep2&success=true&str=");
        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=rebuildStep3&success=true&str=");
        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=rebuildStep4&success=true&str=");
        // file_get_contents($this->urlApi . "administrator/index.php?option=com_jreviews&format=ajax&data[controller]=admin/admin_reviews&data[action]=rebuildStep5&success=true&str=");

        $app = JFactory::getApplication('site');

        $username = $_GET['name'];
        $secret = $_GET['oid'];
        $dest = $_GET['dest'];
        $to_review = $_GET['to_review'];

        $dest = '/add-review/index.php?option=com_content&clean=titlereview&view=article&is_review=1&id=' . $to_review;

        $credentials['password'] = $secret;

        $match = $this->authenticateopenid($credentials);

        if ($match == -4) {

            $app->redirect($dest);
        } else if ($match == 1) {
            $user = JFactory::getUser($_GET['uid']);
            //Will authorize you as this user.
            JPluginHelper::importPlugin('user');
            $options = array();
            $options['action'] = 'core.login.site';
            $response->username = $user->username;
            $result = $app->triggerEvent('onUserLogin', array((array) $response, $options));
            $logged_user = JFactory::getUser();

            $app->redirect($dest);

        } else if ($match == -2) {
            die('Open Id do not Match');
        } else if ($match == 0) {
            die('User do not have OpenId');
        } else if ($match == -1) {
            die('Unknow User');
        }
    }

    public function vote()
    {
        $userId = $this->getUserUID();
        if ($userId == 0) {
            echo json_encode(array('success' => false, 'message' => 'Cannot vote anonymously'), JSON_UNESCAPED_UNICODE);
            return;
        }

        $data = new stdClass();

        $now = new JDate();
        $now = $now->toSql();

        $data->user = $userId;
        $data->created_by = $userId;
        $data->modified_by = $userId;
        $data->listing_id = $_POST['listing_id'];
        $data->master_id = $_POST['master_id'];
        $data->created_time = $now;
        $data->modified_time = $now;
        $data->state = 1;

        // Insert the object into the user profile table.
        $result = JFactory::getDbo()->insertObject('#__votes_user', $data);

        echo json_encode(array('success' => true, 'obj' => $result), JSON_UNESCAPED_UNICODE);
    }
}
