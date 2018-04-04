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
            $ret['name'] = $row['username'];
        }
        echo json_encode(array('success' => true, 'obj' => $ret), JSON_UNESCAPED_UNICODE);
    }

    public function save()
    {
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
            $this->conn->query($sql);
        }

        $sql = "UPDATE `bak_users` SET `email` = '" . $_POST['email'] . "' , `username` = '" . $_POST['name'] . "', `name` = '" . $_POST['name'] . "' WHERE `bak_users`.`id` = " . $_POST['id'];
        $this->conn->query($sql);
        echo json_encode(array('success' => true, 'message' => 'Ok'));
    }
}
