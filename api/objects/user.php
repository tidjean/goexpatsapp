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
        }
        if ($ret === []) {
            echo json_encode(array('success' => false, 'code' => $GLOBALS['openId']), JSON_UNESCAPED_UNICODE);
        } else {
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
            'name' => $_POST['name'],
            'email' => $_POST['email'],
        ); 
        if ($_POST['password'] != '') {
            $udata['password'] = $_POST['password'];
            $udata['password2'] = $_POST['password'];
        }
        // var_dump($user);die();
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
        } catch (Exception $ex) {
            echo 'Exception: ', $e->getMessage(), '\n';
        }
    }

    public function create()
    {
        $openId = $this->getOpenId();
        $udata = array(
            'name' => $_POST['name'],
            'username' => $_POST['name'],
            'password' => $_POST['password'],
            'email' => $_POST['email'],
            'groups' => array(2), // set the usergroup(s) here (id)

        );

        $user = new JUser;
        try {
            $user->bind($udata);
            $user->save();
            if ($user->id == 0) {
                $lang = &JFactory::getLanguage();
                $lang->load('lib_joomla');
                echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
            } else {
                $sql = "INSERT INTO `bak_fields_values` (`field_id`, `item_id`, `value`) VALUES ('1', '" . $user->id . "', '" . $openId . "')";
                $this->conn->query($sql);
                echo json_encode(array('success' => true, 'message' => 'Ok'));
            }
        } catch (Exception $ex) {
            echo 'Exception: ', $e->getMessage(), '\n';
        }
    }
}
