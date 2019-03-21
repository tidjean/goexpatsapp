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
            $day =  $interval->format('%a');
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
        }


        $ticket = new Ticket();
        $ticket->populate($uid);

        $user = new JUser($uid);
        $udata = array(
            'lastvisitDate' => date('Y-m-d h:i:s'),
        );
        try {
            if ($user->id > 0) {
                $user->bind($udata);
                $user->save();
            }
            if (count($user->getErrors()) > 0) {
                $lang = &JFactory::getLanguage();
                $lang->load('lib_joomla');
                // echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
            } else {
            }
        } catch (Exception $ex) {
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
            'groups' => array(2), // set the usergroup(s) here (id)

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
            $db = JFactory::getDbo();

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
