<?php
class Feed extends DefaultClass
{
    public function get()
    {
        // get the places
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE  state = 1 AND access = 1';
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
        $sql .= 'ORDER BY c.`created` DESC LIMIT 10';
        $result = $this->conn->query($sql);

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['img'] = $this->getImage($row, 1);
            $tmp['type'] = 'place';
            $tmp['date'] = $row['modified'];
            $tmp['color'] = 'marron';
            $tmp['introtext'] = strip_tags($row['introtext']);
            $tmp['introtext'] = mb_substr($tmp['introtext'], 0, 200) . " ...";
            $places[] = $tmp;
        }

        //get the events
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.catid = 228 AND  state = 1 AND access = 1 AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
        ORDER BY jc.jr_endday , jc.jr_eventday ASC
        LIMIT 0, 5';

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['img'] = $this->getImage($row);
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

        //get the articles
        $sql = "SELECT * FROM `bak_content`
        WHERE catid = 57 OR catid = 65 OR catid = 72 OR catid = 656
        ORDER BY `bak_content`.`modified` DESC LIMIT 0, 8";
        $articles = array();
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = $this->getImage($row);
            $articles[] = $tmp;
        }

        //get the reviews
        $sql = "SELECT c.title as title , r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid as contentid, r.rating, c.created, c.images
                FROM `bak_jreviews_comments` as r
                JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
                LEFT JOIN bak_content as c ON jc.contentid = c.id
                WHERE (r.published = 1 AND r.listing_type_id  = 1)
                ORDER BY r.`created` DESC
                LIMIT 0, 10";
        $result = $this->conn->query($sql);
        $reviews = array();
        $ids = array();

        while ($row = $result->fetch_assoc()) {
            if (!in_array($row['contentid'], $ids)) {
                $ids[] = $row['contentid'];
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
                    if (file_exists('/data/tianjin/images/profile/' . $row['userid'] . '.png')) {
                        $tmp['userImg'] = 'https://tianjin.goexpats.com/images/profile/' . $row['userid'] . '.png';
                    } else {
                        $tmp['userImg'] = '/pictures/menu/account.png';
                    }
                }

                $tmp['titleReview'] = $row['titleReview'];
                $tmp['idReview'] = $row['contentid'];
                $tmp['imgReview'] = $this->getImage($row);
                $reviews[] = $tmp;
            }
        }

        if (count($ids) < 10) {

            $sql = "SELECT c.title as title , r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid as contentid, r.rating, c.created, c.images
            FROM `bak_jreviews_comments` as r
            JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
            LEFT JOIN bak_content as c ON jc.contentid = c.id
            WHERE (r.published = 1 AND r.listing_type_id  = 1 AND jc.contentid NOT IN (" . implode(',', $ids) . "))
            ORDER BY r.`created` DESC
            LIMIT 0, 10";

            $result = $this->conn->query($sql);
            while ($row = $result->fetch_assoc()) {
                if (!in_array($row['contentid'], $ids)) {
                    $ids[] = $row['contentid'];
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
                        if (file_exists('/data/tianjin/images/profile/' . $row['userid'] . '.png')) {
                            $tmp['userImg'] = 'https://tianjin.goexpats.com/images/profile/' . $row['userid'] . '.png';
                        } else {
                            $tmp['userImg'] = '/pictures/menu/account.png';
                        }
                    }

                    $tmp['titleReview'] = $row['titleReview'];
                    $tmp['idReview'] = $row['contentid'];
                    $tmp['imgReview'] = $this->getImage($row);
                    $reviews[] = $tmp;
                }
            }
        }

        $ret = array();
        $ret['places'] = $places;
        $ret['events'] = $events;
        $ret['articles'] = $articles;
        $ret['reviews'] = $reviews;

        echo json_encode(array('success' => true, 'obj' => ($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function get2()
    {
        // get the places
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE  state = 1 AND access = 1';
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
        $sql .= 'ORDER BY c.`created` DESC LIMIT 10';
        $result = $this->conn->query($sql);

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['img'] = $this->getImage($row, 1);
            $tmp['type'] = 'place';
            $tmp['date'] = $row['modified'];
            $tmp['color'] = 'marron';
            $tmp['introtext'] = strip_tags($row['introtext']);
            $tmp['introtext'] = mb_substr($tmp['introtext'], 0, 200) . " ...";
            $places[] = $tmp;
        }

        //get the events
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.catid = 228 AND  state = 1 AND access = 1 AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
        ORDER BY jc.jr_endday , jc.jr_eventday ASC
        LIMIT 0, 5';

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $tmp['img'] = $this->getImage($row);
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

        //get the articles
        $sql = "SELECT * FROM `bak_content`
        WHERE catid = 57 OR catid = 65 OR catid = 72 OR catid = 656
        ORDER BY `bak_content`.`modified` DESC LIMIT 0, 8";
        $articles = array();
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = $this->getImage($row);
            $articles[] = $tmp;
        }

        //get the reviews
        $sql = "SELECT c.title as title , r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid as contentid, r.rating, c.created, c.images
                FROM `bak_jreviews_comments` as r
                JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
                LEFT JOIN bak_content as c ON jc.contentid = c.id
                WHERE (r.published = 1 AND r.listing_type_id  = 1)
                ORDER BY r.`created` DESC
                LIMIT 0, 10";
        $result = $this->conn->query($sql);
        $reviews = array();
        $ids = array();

        while ($row = $result->fetch_assoc()) {
            if (!in_array($row['contentid'], $ids)) {
                $ids[] = $row['contentid'];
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
                    if (file_exists('/data/tianjin/images/profile/' . $row['userid'] . '.png')) {
                        $tmp['userImg'] = 'https://tianjin.goexpats.com/images/profile/' . $row['userid'] . '.png';
                    } else {
                        $tmp['userImg'] = '/pictures/menu/account.png';
                    }
                }

                $tmp['titleReview'] = $row['titleReview'];
                $tmp['idReview'] = $row['contentid'];
                $tmp['imgReview'] = $this->getImage($row);
                $reviews[] = $tmp;
            }
        }

        if (count($ids) < 10) {

            $sql = "SELECT c.title as title , r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid as contentid, r.rating, c.created, c.images
            FROM `bak_jreviews_comments` as r
            JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
            LEFT JOIN bak_content as c ON jc.contentid = c.id
            WHERE (r.published = 1 AND r.listing_type_id  = 1 AND jc.contentid NOT IN (" . implode(',', $ids) . "))
            ORDER BY r.`created` DESC
            LIMIT 0, 10";

            $result = $this->conn->query($sql);
            while ($row = $result->fetch_assoc()) {
                if (!in_array($row['contentid'], $ids)) {
                    $ids[] = $row['contentid'];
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
                        if (file_exists('/data/tianjin/images/profile/' . $row['userid'] . '.png')) {
                            $tmp['userImg'] = 'https://tianjin.goexpats.com/images/profile/' . $row['userid'] . '.png';
                        } else {
                            $tmp['userImg'] = '/pictures/menu/account.png';
                        }
                    }

                    $tmp['titleReview'] = $row['titleReview'];
                    $tmp['idReview'] = $row['contentid'];
                    $tmp['imgReview'] = $this->getImage($row);
                    $reviews[] = $tmp;
                }
            }
        }

        $ret = array();
        $ret['places'] = $places;
        $ret['events'] = $events;
        $ret['articles'] = $articles;
        $ret['reviews'] = $reviews;

        echo json_encode(array('success' => true, 'obj' => ($ret)), JSON_UNESCAPED_UNICODE);
    }
}
