<?php
class User extends DefaultClass
{
    public function get()
    {
        $uid = $this->getUserUID();
        $sql = "SELECT * FROM `bak_users` WHERE `id` = " . $uid;
        $result = $this->conn->query($sql);
        $ret = [];

        while ($row = $result->fetch_assoc()) {
            $ret['uid'] = $row['id'];
            $ret['email'] = $row['email'];
            $ret['name'] = $row['name'];
            $ret['username'] = $row['username'];
            $ret['wechatId'] = $GLOBALS['openId'];

            //test if the name can be change
            $string = substr($ret['username'], 0, 4);
            $ret['change'] = $string == 'tje-';
            $datetime1 = new DateTime(substr($row['registerDate'], 0, 10));
            $date2 = new DateTime(date('Y-m-d'));
            $interval = $datetime1->diff($date2);
            $day = $interval->format('%a');
            if ($string == 'tje-' && $day > 1) {
                $ret['forceEmail'] = true;
            } else {
                $ret['forceEmail'] = false;
            }
            if (isset($_POST['img']) || file_exists(__DIR__ . '/../../images/profile/' . $uid . '.png')) {
                $ret['imgUrl'] = $this->urlApi . 'images/profile/' . $ret['uid'] . '.png';
            } else {
                $ret['imgUrl'] = '';
            }

            //get the listings and comment
            $entries = array();
            $entries['classifieds'] = array();
            $entries['places'] = array();
            $entries['articles'] = array();
            $entries['events'] = array();
            $entries['others'] = array();
            $entries['reviews'] = array();
            $entries['reviewsR'] = array();

            $idsReceived = array();

            $sql = "SELECT * FROM `bak_jreviews_content` AS jc
                    LEFT JOIN `bak_content` as c ON jc.contentid = c.id
                    LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
                    WHERE created_by = " . $uid . " AND state = 1 AND access = 1
                    ORDER BY `hits` DESC";
            $result2 = $this->conn->query($sql);

            while ($row2 = $result2->fetch_assoc()) {
                $idsReceived[] = $row2['id'];

                //Classified
                if ($row2['jr_typeclas'] != '') {
                    $classified = new Classified();
                    $tmp = $classified->parseAll($row2);
                    $entries['classifieds'][] = $tmp;
                }
                //places
                elseif ($row2['jr_businesstype'] != '') {
                    $place = new Place();
                    $tmp = $place->parseAll($row2);
                    $entries['places'][] = $tmp;
                }
                //event
                elseif ($row2['catid'] == 228) {
                    $event = new Event();
                    $tmp = $event->parseAll($row2);
                    $entries['events'][] = $tmp;
                }
                // article
                elseif ($row2['catid'] == 56 || $row2['catid'] == 57 || $row2['catid'] == 65 || $row2['catid'] == 72) {
                    $tmp = array();
                    $tmp['title'] = $row2['title'];
                    $tmp['id'] = $row2['id'];
                    $tmp['img'] = $this->getImage($row2);
                    $entries['articles'][] = $tmp;
                } else {
                    $tmp = array();
                    $tmp['title'] = $row2['title'];
                    $tmp['id'] = $row2['id'];
                    $tmp['catid'] = $row2['catid'];
                    $tmp['img'] = $this->getImage($row2);
                    $entries['others'][] = $tmp;
                    // var_dump($row2);
                    // die();
                }
            }

            //get the reviews
            $sql = "SELECT r.id as id, c.title as title , r.comments as comments, r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid, r.rating, r.pid, c.images, c.title as titleListing, jc.jr_typeclas,  jc.jr_businesstype, c.catid
        FROM `bak_jreviews_comments` as r
        JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        WHERE r.userid = " . $uid . " AND r.published = 1
        ORDER BY r.created DESC";

            $result = $this->conn->query($sql);
            while ($row = $result->fetch_assoc()) {
                $tmp = $this->parseComment($row);
                $entries['reviews'][] = $tmp;
            }

            //get the reviews received
            if (count($idsReceived) > 0) {
                $sql = "SELECT r.id as id, c.title as title , r.comments as comments, r.userid as userid, r.title as titleReview, r.name as nameAuthor, jc.contentid, r.rating, r.pid, c.images, c.title as titleListing, jc.jr_typeclas,  jc.jr_businesstype, c.catid
        FROM `bak_jreviews_comments` as r
        JOIN bak_jreviews_content as jc ON jc.contentid = r.pid
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        WHERE r.pid IN (" . implode(',', $idsReceived) . ") AND r.published = 1
        ORDER BY r.created DESC";
                $result = $this->conn->query($sql);
                $reviewed = false;
                while ($row = $result->fetch_assoc()) {
                    $tmp = $this->parseComment($row);
                    $entries['reviewsR'][] = $tmp;
                }
            }

            $ret['entries'] = $entries;
            $ticket = new Ticket();
            $ticket->populate($uid);
        }

        $user = new JUser($uid);
        $udata = array(
            'lastvisitDate' => date('Y-m-d h:i:s'),
        );
        try {
            if ($user->id > 0) {
                $user->bind($udata);
                $user->save();

                jimport('joomla.user.helper');
                JUserHelper::addUserToGroup($user->id, 9);
            }
            if (count($user->getErrors()) > 0) {
                $lang = &JFactory::getLanguage();
                $lang->load('lib_joomla');
                // echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
            } else {
            }
        } catch (Exception $e) {
            echo 'Exception: ', $e->getMessage(), '\n';
        }
        if ($ret === []) {
            echo json_encode(array('success' => false, 'code' => $GLOBALS['openId']), JSON_UNESCAPED_UNICODE);
        } else {
            if (isset($_POST['img']) && !file_exists(__DIR__ . '/../../images/profile/' . $uid . '.png')) {
                $img = file_get_contents($_POST['img']);
                $i = file_put_contents(__DIR__ . '/../../images/profile/' . $ret['uid'] . '.png', $img);
            }
            echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
        }
    }

    private function parseComment($row)
    {
        $tmp = array();
        $tmp['rating'] = substr($row['rating'], 0, 3);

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
        $tmp['imgReview'] = $this->getImage($row);
        $tmp['idReview'] = $row['contentid'];
        $tmp['idListing'] = $row['pid'];
        $tmp['titleListing'] = $row['titleListing'];

        // var_dump($row);die();
        //Classified
        if ($row['jr_typeclas'] != '') {
            $tmp['typeListing'] = 'classified';
        }
        //places
        elseif ($row['jr_businesstype'] != '') {
            $tmp['typeListing'] = 'place';

        }
        //event
        elseif ($row['catid'] == 228) {
            $tmp['typeListing'] = 'event';
        }

        if ($tmp['rating'] == '0.0') {
            $tmp['title'] = $row['titleReview'] . ' - ' . $row['titleListing'];
            $tmp['comment'] = $row['comments'];
        } else {
            $tmp['rating_png'] = round($row['rating'] * 2, 0) / 2;
            $tmp['created'] = date('d/m/Y', strtotime(substr($row['created'], 0, 10)));
            $tmp['title'] = $row['title'];
            $tmp['comments'] = strip_tags($row['comments']);

            // //get the pictures
            $sql = "SELECT * FROM `bak_jreviews_media` WHERE `review_id` = " . $row['id'] . "
        AND published = 1 ORDER BY `main_media` DESC ";
            $resultP = $this->conn->query($sql);
            $tmp['pictures'] = array();
            while ($p = $resultP->fetch_assoc()) {
                $tmp['pictures'][] = $this->urlApi . $this->mediaPath . $p['rel_path'] . $p['filename'] . '.' . $p['file_extension'];
            }
        }
        return $tmp;
    }
    public function save()
    {
        $rest_json = file_get_contents("php://input");
        $_POST = json_decode($rest_json, true);

        $uid = $this->getUserUID();
        $user = new JUser($uid);
        $udata = array(
            'name' => ltrim(trim($_POST['name'])),
            'username' => ltrim(trim($_POST['username'])),
            'email' => $_POST['email'],
        );
        if ($_POST['password'] != '') {
            $udata['password'] = $_POST['password'];
            $udata['password2'] = $_POST['password'];
        }
        try {
            $user->bind($udata);
            $user->save();
            if (count($user->getErrors()) > 0) {
                $lang = &JFactory::getLanguage();
                $lang->load('lib_joomla');
                echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
            } else {
                echo json_encode(array('success' => true, 'message' => 'Ok'));
            }

            if (isset($_POST['img']) && !file_exists(__DIR__ . '/../../images/profile/' . $uid . '.png')) {
                $img = file_get_contents($_POST['img']);
                $i = file_put_contents(__DIR__ . '/../../images/profile/' . $uid . '.png', $img);
            }
        } catch (Exception $ex) {
            echo 'Exception: ', $e->getMessage(), '\n';
        }
    }

    public function create()
    {
        $openId = $this->getOpenId();

        $u = 'tje-' . uniqid();
        $p = 'tianjin';
        $udata = array(
            'name' => $_POST['alias'],
            'username' => $u,
            'password' => $p,
            'email' => $u . '@tianjinexpats.com',
            'guess' => false,
            'groups' => array(2, 9), // set the usergroup(s) here (id)

        );
        $user = new JUser;

        $db = JFactory::getDbo();
        $query = $db->getQuery(true);

        $query->select($db->quoteName(array('item_id')));
        $query->from($db->quoteName('#__fields_values'));
        $query->where($db->quoteName('value') . ' LIKE "' . $openId . '"');
        $db->setQuery($query);
        $row = $db->loadRow();

        if ($row) {
            var_dump($row);
            echo json_encode(array('success' => false, 'message' => 'Wechat ID already exists.'));
        } else {
            try {
                $user->bind($udata);
                $user->save();
                if ($user->id == 0) {
                    $lang = &JFactory::getLanguage();
                    $lang->load('lib_joomla');
                    echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
                } else {
                    $profile = new stdClass();
                    $profile->field_id = 1;
                    $profile->item_id = $user->id;
                    $profile->value = $openId;

                    // Insert the object into the user profile table.
                    $result = JFactory::getDbo()->insertObject('#__fields_values', $profile);

                    echo json_encode(array('success' => true, 'message' => 'Ok'));

                    if (isset($_POST['img']) && !file_exists(__DIR__ . '/../../images/profile/' . $user->id . '.png')) {
                        $img = file_get_contents($_POST['img']);
                        $i = file_put_contents(__DIR__ . '/../../images/profile/' . $user->id . '.png', $img);
                    }
                }
            } catch (Exception $ex) {
                echo 'Exception: ', $e->getMessage(), '\n';
            }
        }
    }

    public function link()
    {
        $username = $_POST['name'];
        $secret = $_POST['oid'];
        $jompas = $_POST['jompas'];

        $app = JFactory::getApplication('site');

        $credentials = array();
        $credentials['username'] = $username;
        $credentials['password'] = $jompas;

        // $user = JUser::getInstance($username);
        $app->login($credentials);
        $logged_user = JFactory::getUser();
        $successid = (int) $logged_user->id;

        if ($successid == 0) {
            echo json_encode(array('success' => false, 'message' => 'Invalid username/password'));
            return -1;
        } else {

            //verification que l'openid est pas deja enregistre pour cet user, ca ne devrait jamais arrive mais bon...
            $db = JFactory::getDbo();

            $query = $db->getQuery(true);

            $query->select($db->quoteName(array('item_id')));
            $query->from($db->quoteName('#__fields_values'));
            $query->where($db->quoteName('item_id') . ' = ' . $successid);
            $db->setQuery($query);
            $row = $db->loadRow();

            $query = $db->getQuery(true);

            $secretdb = "'" . $secret . "'";
            $query->select($db->quoteName(array('item_id')));
            $query->from($db->quoteName('#__fields_values'));
            $query->where($db->quoteName('value') . ' = ' . $secretdb);
            $db->setQuery($query);
            $row2 = $db->loadRow();

            if (!$row && !$row2) {

                $profile = new stdClass();
                $profile->field_id = 1;
                $profile->item_id = $successid;
                $profile->value = $secret;

                // Insert the object into the user profile table.
                $result = JFactory::getDbo()->insertObject('#__fields_values', $profile);

                jimport('joomla.user.helper');
                JUserHelper::addUserToGroup($successid, 9);

                echo json_encode(array('success' => true, 'message' => 'Ok'));

            } else {
                echo json_encode(array('success' => false, 'message' => 'Already have an openid with that user'));
            }
        }
        $app->logout();
    }

    public function uploadImage()
    {
        $uid = $this->getUserUID();
        if ($uid > 0) {
            $tempFileName = $_FILES["file"]["tmp_name"];
            $r = move_uploaded_file($tempFileName, __DIR__ . '/../../images/profile/' . $uid . '.png');
        }
        var_dump($_GET);
        var_dump($r);
    }
}
