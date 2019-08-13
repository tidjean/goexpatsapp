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
            $string2 = substr($ret['email'], 0, 4);
            $ret['change'] = $string == 'tje-' | $string == '';
            $datetime1 = new DateTime(substr($row['registerDate'], 0, 10));
            $date2 = new DateTime(date('Y-m-d'));
            $interval = $datetime1->diff($date2);
            $day = $interval->format('%a');
            if (($string == 'tje-'|| $string2 == 'tje-') && $day > 1) {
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

            //populate the tichets
            $ticket = new Ticket();
            $ticket->populate($uid);
        }

        $user = new JUser($uid);
        $udata = array(
            'lastvisitDate' => JFactory::getDate()->format('Y-m-d h:i:s'),
        );
        try {
            if ($user->id > 0) {
                $user->bind($udata);
                $user->save();

                jimport('joomla.user.helper');
                JUserHelper::removeUserFromGroup($user->id, 2);
                JUserHelper::addUserToGroup($user->id, 10);
                $user = new JUser($uid);
                $ret['group'] = $user->groups;
            }
            if (count($user->getErrors()) > 0) {
                $lang = &JFactory::getLanguage();
                $lang->load('lib_joomla');
                echo json_encode(array('success' => false, 'message' => JText::_($user->getError())));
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
            'groups' => array(10), // set the usergroup(s) here (id)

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
                JUserHelper::removeUserFromGroup($successid, 2);
                JUserHelper::addUserToGroup($successid, 10);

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

    public function hongbao()
    {
        //get the hongbao configuration
        $str = file_get_contents(__DIR__ . '/../hongbao.json');
        $json = json_decode($str, true);

        $db = JFactory::getDbo();

        /*LISTINGS*/

        //get the lists of listings IDs
        $query = $db->getQuery(true);
        $query->select($db->quoteName('related_id'));
        $query->from($db->quoteName('#__hongbao'));
        $query->where($db->quoteName('related_type') . ' LIKE "listing"');
        $db->setQuery($query);
        $ids_sql = $db->loadRowList();
        $ids = array();
        foreach ($ids_sql as $id) {
            $ids[] = $id[0];
        }

        // Create a new query object.
        $query = $db->getQuery(true);

        // Select all records from the user profile table where key begins with "custom.".
        // Order it by the ordering field.
        $conditions = array();
        $conditions[] = $db->quoteName('c.created_by') . ' = ' . $_GET['id'];
        $conditions[] = $db->quoteName('c.created') . ' >= "' . $json['start'] . ' 00:00:00"';
        $conditions[] = $db->quoteName('c.created') . ' < "' . $json['end'] . ' 00:00:00"';
        $conditions[] = $db->quoteName('jc.jr_typeclas') . ' NOT LIKE "%job-offer%"';
        if (count($ids) > 0) {
            $conditions[] = $db->quoteName('c.id') . ' NOT IN (' . implode(',', $ids) . ')';
        }

        $query->select($db->quoteName(array('c.title', 'c.id')));
        $query->from($db->quoteName('#__content', 'c'));
        $query->join('INNER', $db->quoteName('#__jreviews_content', 'jc') . ' ON (' . $db->quoteName('jc.contentid') . ' = ' . $db->quoteName('c.id') . ')');
        $query->where($conditions);

        // Reset the query using our newly populated query object.
        $db->setQuery($query);
        $res = $db->loadAssocList();

        //create the hongbao
        foreach ($res as $r) {
            $data = new stdClass();
            $data->status = 0;
            $data->related_id = $r['id'];
            $data->related_type = 'listing';
            $data->uid = $_GET['id'];
            $data->date = date('Y-m-d M:i:s');
            $data->rmb = rand($json['min_price'], $json['max_price']);
            $result = JFactory::getDbo()->insertObject('#__hongbao', $data);
        }

        /*REVIEW and COMMENTS*/

        //get the lists of reviews IDs
        $query = $db->getQuery(true);
        $query->select($db->quoteName('related_id'));
        $query->from($db->quoteName('#__hongbao'));
        $query->where($db->quoteName('related_type') . ' LIKE "review"');
        $db->setQuery($query);
        $ids_sql = $db->loadRowList();
        $ids = array();
        foreach ($ids_sql as $id) {
            $ids[] = $id[0];
        }

        // Select all records from the user profile table where key begins with "custom.".
        // Order it by the ordering field.
        $query = $db->getQuery(true);
        $conditions = array();
        $conditions[] = $db->quoteName('c.userid') . ' = ' . $_GET['id'];
        $conditions[] = $db->quoteName('c.created') . ' >= "' . $json['start'] . ' 00:00:00"';
        $conditions[] = $db->quoteName('c.created') . ' < "' . $json['end'] . ' 00:00:00"';
        if (count($ids) > 0) {
            $conditions[] = $db->quoteName('c.id') . ' NOT IN (' . implode(',', $ids) . ')';
        }

        $query->select($db->quoteName(array('c.title', 'c.id')));
        $query->from($db->quoteName('#__jreviews_comments', 'c'));
        $query->where($conditions);

        // Reset the query using our newly populated query object.
        $db->setQuery($query);
        $res = $db->loadAssocList();

        //create the hongbao
        foreach ($res as $r) {
            $data = new stdClass();
            $data->status = 0;
            $data->related_id = $r['id'];
            $data->related_type = 'review';
            $data->uid = $_GET['id'];
            $data->date = date('Y-m-d M:i:s');
            $data->rmb = rand($json['min_price'], $json['max_price']);
            $result = JFactory::getDbo()->insertObject('#__hongbao', $data);
        }

        /*ACTION*/
        $conditions = array();
        $conditions[] = $db->quoteName('uid') . ' = ' . $_GET['id'];
        $conditions[] = $db->quoteName('status') . ' = 0';
        $query = $db->getQuery(true);
        $query->select($db->quoteName(array('id', 'related_type', 'related_id')));
        $query->from($db->quoteName('#__hongbao'));
        $query->where($conditions);
        $db->setQuery($query);
        $res = $db->loadAssoc();

        if ($res['related_type'] === 'listing') {
            $query = $db->getQuery(true);
            $query->select($db->quoteName('title'));
            $query->from($db->quoteName('#__content'));
            $query->where($db->quoteName('id') . ' = ' . $res['related_id']);
            $db->setQuery($query);
            $res2 = $db->loadAssoc();
        }
        $res['title'] = $res2['title'];

        $ret = $this->sendMoney(1, $_GET['openId'], $desc = 'testhongbao');

        echo json_encode(array('success' => true, 'message' => $ret));
    }

    /**    * [xmltoarray xml格式转换为数组]
     * * @param  [type] $xml [xml]
     * * @return [type]      [xml 转化为array]
     * */
    public function xmltoarray($xml)
    {
        //禁止引用外部xml实体
        libxml_disable_entity_loader(true);
        $xmlstring = simplexml_load_string($xml, 'SimpleXMLElement', LIBXML_NOCDATA);
        $val = json_decode(json_encode($xmlstring), true);
        return $val;
    }
    /**
     * * [arraytoxml 将数组转换成xml格式（简单方法）:]
     * * @param  [type] $data [数组]
     * * @return [type]       [array 转 xml]
     * */
    public function arraytoxml($data)
    {
        $str = '<xml>';
        foreach ($data as $key => $val) {
            // if (is_numeric($val)){
                $str.="<".$key.">".$val."</".$key.">";
            // }else{
                // $str.="<".$key."><![CDATA[". $val ."]]></".$key.">";
            // }
        }$str .= '</xml>';
        return utf8_encode($str);
    }
    /**
     * * [createNoncestr 生成随机字符串]
     * * @param  integer $length [长度]
     * * @return [type]          [字母大小写加数字]
     * */
    public function createNoncestr($length = 32)
    {
        $chars = "ABCDEFGHIJKLMNOPQRSTUVWXYabcdefghijklmnopqrstuvwxyz0123456789";
        $str = "";
        for ($i = 0; $i < $length; $i++) {
            $str .= substr($chars, mt_rand(0, strlen($chars) - 1), 1);
        }
        return $str;
    }
    /**
     * * [curl_post_ssl 发送curl_post数据]
     * @param  [type]  $url     [发送地址]
     * @param  [type]  $xmldata [发送文件格式]
     * @param  [type]  $second [设置执行最长秒数]
     * @param  [type]  $aHeader [设置头部]
     * @return [type]           [description]
     */
    public function curl_post_ssl($url, $xmldata, $second = 30, $aHeader = array())
    {
        $isdir = $this->basePath . "/api/wechat/"; //证书位置;绝对路径
        $ch = curl_init(); //初始化curl
        curl_setopt($ch, CURLOPT_TIMEOUT, $second); //设置执行最长秒数
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1); //要求结果为字符串且输出到屏幕上
        curl_setopt($ch, CURLOPT_URL, $url); //抓取指定网页
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // 终止从服务端进行验证
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false); //
        curl_setopt($ch, CURLOPT_SSLCERTTYPE, 'PEM'); //证书类型
        curl_setopt($ch, CURLOPT_SSLCERT, $isdir . 'apiclient_cert.pem'); //证书位置
        curl_setopt($ch, CURLOPT_SSLKEYTYPE, 'PEM'); //CURLOPT_SSLKEY中规定的私钥的加密类型
        curl_setopt($ch, CURLOPT_SSLKEY, $isdir . 'apiclient_key.pem'); //证书位置
        curl_setopt($ch, CURLOPT_CAINFO, 'PEM');
        curl_setopt($ch, CURLOPT_CAINFO, $isdir . 'rootca.pem');
        if (count($aHeader) >= 1) {
            curl_setopt($ch, CURLOPT_HTTPHEADER, $aHeader); //设置头部
        }
        curl_setopt($ch, CURLOPT_POST, 1); //post提交方式
        curl_setopt($ch, CURLOPT_POSTFIELDS, $xmldata); //全部数据使用HTTP协议中的"POST"操作来发送
        $data = curl_exec($ch); //执行回话
        if ($data) {
            curl_close($ch);
            return $data;
        } else {
            $error = curl_errno($ch);
            echo "call faild, errorCode:$error\n";
            curl_close($ch);
            return false;
        }
    }

    // const APPID = 'wx57d2f234802d3fda';
    // const MCHID = '1487351292';
    // const KEY = 'tianjintidjeanpeterqwe123ASDcool';
    // const APPSECRET = 'tianjintidjeanpeterqwe123ASDcool';
    // const IP = '47.105.132.114';

    /**
     * * [sendMoney 企业付款到零钱]
     * @param  [type] $amount     [发送的金额（分）目前发送金额不能少于1元]
     * @param  [type] $re_openid  [发送人的 openid]
     * @param  string $desc       [企业付款描述信息 (必填)]
     * @param  string $check_name [收款用户姓名 (选填)]
     * @return [type]             [description]    */
    public function sendMoney($amount, $re_openid, $desc = '测试', $check_name = '')
    {
        $total_amount = $amount;
        define("APPID2", "wx57d2f234802d3fda"); // 商户账号appid
        define("MCHID2", "1487351292"); // 商户号 d
        define("SECRECT_KEY2", "tianjintidjeanpeterqwe123ASDcool"); //支付密钥签名
        define("IP", "47.105.132.114"); //IP

        $data = array(
            'wxappid' => 'wx57d2f234802d3fda', //商户账号appid
            'mch_id' => '1487351292', //商户号
            'nonce_str' => $this->createNoncestr(), //随机字符串
            'mch_billno' => $this->createNoncestr(28),
            'send_name' => 'Goexpats',
            'partner_trade_no' => date('YmdHis') . rand(1000, 9999), //商户订单号
            're_openid' => $re_openid, //用户openid
            'check_name' => 'NO_CHECK', //校验用户姓名选项,
            're_user_name' => 'Tidjean', //收款用户姓名
            'total_amount' => 100, //金额
            'total_num' => 1, //金额
            'wishing' => $desc, //企业付款描述信息
            'act_name' => 'thanks', //企业付款描述信息
            'remark' => 'thanksremarks', //企业付款描述信息
            'spbill_create_ip' => '47.105.132.114', //Ip地址
        ); //生成签名算法
        // $data = array(
        //     'mch_appid' => 'wx57d2f234802d3fda', //商户账号appid
        //     'mchid' => '1487351292', //商户号
        //     'nonce_str' => $this->createNoncestr(), //随机字符串
        //     // 'mch_billno' => $this->createNoncestr(28),
        //     // 'send _name' => 'Goexpats',
        //     'partner_trade_no' => date('YmdHis') . rand(1000, 9999), //商户订单号
        //     'openid' => $re_openid, //用户openid
        //     'check_name' => 'NO_CHECK', //校验用户姓名选项,
        //     // 're_user_name' => 'Tidjean', //收款用户姓名
        //     'amount' => 100, //金额
        //     'total_num' => 1, //金额
        //     'desc' => $desc, //企业付款描述信息
        //     // 'act_name' => 'thanks', //企业付款描述信息
        //     // 'remark' => 'thanksremarks', //企业付款描述信息
        //     'spbill_create_ip' => '47.105.132.114', //Ip地址
        // ); //生成签名算法
        $secrect_key = 'tianjintidjeanpeterqwe123ASDcool'; ///这个就是个API密码。MD5 32位。
        // $data = array_filter($data);
        ksort($data);
        $str = '';
        foreach ($data as $k => $v) {
            $str .= $k . '=' . $v . '&';
        }
        $str .= 'key=tianjintidjeanpeterqwe123ASDcool';// . $secrect_key;
        var_dump($str);
        $data['sign'] = strtoupper(md5($str)); //生成签名算法
        // $data['sign'] = md5($str); //生成签名算法
        var_dump($data);
        
        $xml = $this->arraytoxml($data);
        var_dump($xml);
        // $url = 'https://api.mch.weixin.qq.com/mmpaymkttransfers/promotion/transfers'; //调用接口
        $url = 'Https://api.mch.weixin.qq.com/mmpaymkttransfers/sendredpack';
        $res = $this->curl_post_ssl($url, $xml);
        $return = $this->xmltoarray($res);
        print_r($return);

        $responseObj = simplexml_load_string($res, 'SimpleXMLElement', LIBXML_NOCDATA);
        echo $res = $responseObj->return_code; //SUCCESS  如果返回来SUCCESS,则发生成功，处理自己的逻辑
        return $res;
    }

}
