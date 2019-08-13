<?php
class Poster extends DefaultClass
{
    public function poster1()
    {
        $id = $_GET['id'];
        $style = $_GET['style'];

        $form = $this->init_fields($id, $style);

        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($form)), JSON_UNESCAPED_UNICODE);
    }

    public function poster2()
    {
        $id = $_GET['id'];
        $style = $_GET['style'];

        $tab[0][0] = $_POST['title'];
        $tab[1][0] = $_POST['description'];
        $tab[2][0] = $_POST['price'];
        $tab[3][0] = $_POST['place'];
        $tab[4][0] = $_POST['month'];
        $tab[5][0] = $_POST['day'];
        $tab[6][0] = $_POST['weekday'];
        $tab[7][0] = $_POST['time'];
        $tab[8][0] = $this->basePath . str_replace($this->urlApi, '', $_POST['image']);
        $tab[9][0] = $_POST['selectedColor'];

        $file = $this->generate_poster($tab, $id, $style, 0);
        $url = $this->urlApi . str_replace($this->basePath, '', $file);
        echo json_encode(array('success' => true, 'obj' => array('url' => $url)), JSON_UNESCAPED_UNICODE);
    }

    private function init_fields($id, $style)
    {
        $form = array();

        $sql = "SELECT * FROM bak_content WHERE id=" . $id . ";";
        $result = $this->conn->query($sql);
        $joominfo = $result->fetch_assoc();

        $sql = "SELECT * FROM bak_jreviews_content WHERE contentid=" . $id . ";";
        $result = $this->conn->query($sql);
        $jrevinfo = $result->fetch_assoc();

        //get the pictures
        $sql = "SELECT * FROM `bak_jreviews_media` WHERE `listing_id` = " . $_GET['id'] . " AND published = 1 ORDER BY ordering ASC";
        $result = $this->conn->query($sql);
        $form['pictures'] = array();
        while ($row = $result->fetch_assoc()) {
            $form['pictures'][] = $this->urlApi . $this->mediaPath . $row['rel_path'] . $row['filename'] . '.' . $row['file_extension'];
        }
        if (count($ret['pictures']) == 0) {
            $ret['pictures'][] = $this->urlApi . $this->mediaPath . 'defaultImage2.jpg';
        }

        $input1 = array(
            'name' => 'input1',
            'label' => 'Title',
            'icone' => '../../pictures/infos_icons/title.png',
            'mandatory' => true,
            'type' => 'text',
            'value' => $joominfo['title'],
            'placeholder' => 'Title',
        );
        $input2 = array(
            'name' => 'input2',
            'label' => 'Description',
            'icone' => '',
            'mandatory' => true,
            'type' => 'textarea',
            'value' => $jrevinfo['jr_minidesc'],
            'placeholder' => 'Description',
        );

        if ($joominfo['catid'] == 228) {
            $input3 = array(
                'name' => 'input3',
                'label' => 'Price',
                'icone' => '../../pictures/infos_icons/price.png',
                'mandatory' => true,
                'type' => 'text',
                'value' => ($jrevinfo['jr_eventprice'] ? $jrevinfo['jr_eventprice'] : "Price"),
                'placeholder' => 'Price',
            );
            if ($jrevinfo['jr_eventlocation']) {
                $field5 = $jrevinfo['jr_eventlocation'];
                $field5 = (explode('*', $field5))[1];
                $sql = "SELECT title FROM `bak_content` WHERE `id` = " . $field5;
                $input4 = array(
                    'name' => 'input4',
                    'label' => 'Location',
                    'icone' => '',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => (($this->conn->query($sql))->fetch_assoc())['title'],
                    'placeholder' => 'Location',
                );
            }


            $input8 = array(
                'name' => 'input8',
                'label' => 'Time',
                'icone' => '../../pictures/infos_icons/time.png',
                'mandatory' => true,
                'type' => 'text',
                'value' => ($jrevinfo['jr_timestart'] ? $jrevinfo['jr_timestart'] : "Time"),
                'placeholder' => 'Time',
            );
            $input5 = array(
                'name' => 'input5',
                'label' => 'Month',
                'icone' => '../../pictures/infos_icons/time.png',
                'mandatory' => true,
                'type' => 'text',
                'value' => date('F', strtotime($jrevinfo['jr_eventday'])),
                'placeholder' => 'Month',
            );
            $input6 = array(
                'name' => 'input6',
                'label' => 'Day',
                'icone' => '../../pictures/infos_icons/time.png',
                'mandatory' => true,
                'type' => 'text',
                'value' => date('d', strtotime($jrevinfo['jr_eventday'])),
                'placeholder' => 'Day',
            );
            $input7 = array(
                'name' => 'input7',
                'label' => 'Day of week',
                'icone' => '../../pictures/infos_icons/time.png',
                'mandatory' => true,
                'type' => 'text',
                'value' => date('l', strtotime($jrevinfo['jr_eventday'])),
                'placeholder' => 'Day of week',
            );
            if ($style == 2) {
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'aaaaaaa',
                    'icone' => '../../pictures/infos_icons/time.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => date('F', strtotime($jrevinfo['jr_eventday'])),
                    'placeholder' => 'aaaaaaa',
                );
            }
        }

        //si j'ai une place
        if ($joominfo['catid'] == 95) {
            if ($style == 1) {
                $input1 = array(
                    'name' => 'input1',
                    'label' => 'Address',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_englishaddress'] ? $jrevinfo['jr_englishaddress'] : "Address or other relevant informations"),
                    'placeholder' => 'Address',
                );
                $input4 = array(
                    'name' => 'input4',
                    'label' => 'Title',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => $joominfo['title'],
                    'placeholder' => 'Title',
                );
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephone'] ? "tel: " . $jrevinfo['jr_telephone'] : "tel: " . "13999999999"),
                    'placeholder' => 'Phone',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "CONTACT",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "NOW!",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "US",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechat'] ? "wechat: " . $jrevinfo['jr_wechat'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat ID',
                );
            }

            if ($style == 2) {
                $input4 = array(
                    'name' => 'input1',
                    'label' => 'Address',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_englishaddress'] ? $jrevinfo['jr_englishaddress'] : "Address or other relevant informations"),
                    'placeholder' => 'Address',
                );
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephone'] ? $jrevinfo['jr_telephone'] : "13999999999"),
                    'placeholder' => 'Phone',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "RSVP",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "INFO",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "BOOKING",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechat'] ? "wechat: " . $jrevinfo['jr_wechat'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat ID',
                );
            }

            if ($style == 3) {
                $input4 = array(
                    'name' => 'input4',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephone'] ? "tel: " . $jrevinfo['jr_telephone'] : "tel :" . "13999999999"),
                    'placeholder' => 'Phone number',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "RSVP",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "INFO",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "BOOKING",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Text 4',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "CONTACT",
                    'placeholder' => 'Text 4',
                );
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechat'] ? "wechat: " . $jrevinfo['jr_wechat'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat',
                );
            }
        }

        //si j'ai un classified
        if ($joominfo['catid'] == 227) {

            if ($style == 1) {
                //if en une ligne
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephoneinf'] ? $jrevinfo['jr_telephoneinf'] : "13888888888"),
                    'placeholder' => 'Phone',
                );
                $input4 = array(
                    'name' => 'input4',
                    'label' => 'Mail',
                    'icone' => '../../pictures/infos_icons/mail.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_emailci'] ? $jrevinfo['jr_emailci'] : "info@mail.com"),
                    'placeholder' => 'Email',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "CONTACT",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "NOW!",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "US",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechatci'] ? "wechat: " . $jrevinfo['jr_wechatci'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat ID',
                );
            }
            if ($style == 2) {
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephoneinf'] ? $jrevinfo['jr_telephoneinf'] : "13888888888"),
                    'placeholder' => 'Phone',
                );
                $input4 = array(
                    'name' => 'input4',
                    'label' => 'Mail',
                    'icone' => '../../pictures/infos_icons/mail.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_emailci'] ? $jrevinfo['jr_emailci'] : "info@mail.com"),
                    'placeholder' => 'Email',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "CONTACT",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "NOW!",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "US",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechatci'] ? "wechat: " . $jrevinfo['jr_wechatci'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat ID',
                );
            }

            if ($style == 3) {
                $input3 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/phone.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_telephoneinf'] ? $jrevinfo['jr_telephoneinf'] : "13888888888"),
                    'placeholder' => 'Phone',
                );
                $input4 = array(
                    'name' => 'input3',
                    'label' => 'Phone',
                    'icone' => '../../pictures/infos_icons/mail.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_emailci'] ? $jrevinfo['jr_emailci'] : "info@mail.com"),
                    'placeholder' => 'Email',
                );
                $input5 = array(
                    'name' => 'input5',
                    'label' => 'Text 1',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "CONTACT",
                    'placeholder' => 'Text 1',
                );
                $input6 = array(
                    'name' => 'input6',
                    'label' => 'Text 3',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "NOW!",
                    'placeholder' => 'Text 3',
                );
                $input7 = array(
                    'name' => 'input7',
                    'label' => 'Text 2',
                    'icone' => '../../pictures/infos_icons/title.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => "US",
                    'placeholder' => 'Text 2',
                );
                $input8 = array(
                    'name' => 'input8',
                    'label' => 'Wechat',
                    'icone' => '../../pictures/infos_icons/wechat.png',
                    'mandatory' => true,
                    'type' => 'text',
                    'value' => ($jrevinfo['jr_wechat'] ? "wechat: " . $jrevinfo['jr_wechat'] : "wechat: " . "wechatid"),
                    'placeholder' => 'Wechat ID',
                );
            }
        }



        $form['inputs'] = array(
            $input1,
            $input3,
            $input4,
            $input5,
            $input6,
            $input7,
            $input8,
            $input2,
        );

        return $form;
    }
    private function generate_poster($tab, $idt, $style, $miniature)
    {
        $tab = array_map('clean', $tab);
        //netttoyage des textes et des donness
        for ($i = 0; $i < count($tab); $i++) {
            $tab[$i] = str_replace("&", "", $tab[$i]);
            $tab[$i] = str_replace(">", "", $tab[$i]);
            $tab[$i] = str_replace("<", "", $tab[$i]);
        }
        if ($style == 1) {
            $file_name = $this->create_poster1($tab[0], $tab[3], $tab[4], $tab[5], $tab[6], $tab[2], $tab[7], $idt, $tab[8], $tab[1], $tab[9], $miniature);
        }

        if ($style == 2) {
            $file_name = $this->create_poster2($tab[0], $tab[3], $tab[4], $tab[5], $tab[6], $tab[2], $tab[7], $idt, $tab[8], $tab[1], $tab[9], $miniature);
        }

        if ($style == 3) {
            $file_name = $this->create_poster3($tab[0], $tab[3], $tab[4], $tab[5], $tab[6], $tab[2], $tab[7], $idt, $tab[8], $tab[1], $tab[9], $miniature);
        }

        //NETTOYAGE DES FICHIER TEMPORAIRES
        $clean = "find . -name '*to_del*' -mmin +10  -exec rm {} \;";
        exec($clean);
        return $file_name;
    }

    private function get_path($id)
    {

        $jm = new JConfig();
        $this->conn = new mysqli($jm->host, $jm->user, $jm->password, $jm->db);
        $this->conn->query("SET NAMES 'utf8'");

        $sql = "SELECT catid FROM bak_content WHERE id = " . $id . ";";
        $result = $this->conn->query($sql);
        $row = $result->fetch_assoc();

        $cat = $row['catid'];
        switch ($cat) {
            case 228:
                return "pages/events/event?id=" . $id;
                break;
            case 95:
                return "pages/places/place?id=" . $id;
                break;
            case 227:
                return "pages/classifieds/classified?id=" . $id;
                break;
            case 56:case 57:case 65:case 72:
                return "pages/arts/art?id=" . $id;
                break;

        }

    }

    private function create_qr_code($path, $destination, $unik)
    {
        $jm = new JConfig();
        exec("mkdir " . $jm->tmp_path . $destination);
        $tokenUrl = "https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=wx57d2f234802d3fda&secret=97c7b4a1af6a71055ea0d5807f6f0bbb";
        $html = file_get_contents($tokenUrl);
        $arr = json_decode($html, true);

        $access_token = $arr['access_token'];

        $width = 430;
        $is_hyaline = true;

        $post_data = '{"path":"' . $path . '","width":' . $width . '}';
        //  $post_data='{"path":"'.$path.'","width":'.$width.',"is_hyaline":'.$is_hyaline.'}';
        $url = "https://api.weixin.qq.com/cgi-bin/wxaapp/createwxaqrcode?access_token=" . $access_token;
        $url = "https://api.weixin.qq.com/wxa/getwxacode?access_token=" . $access_token;
        //createwxaqrcode

        $result = $this->api_notice_increment($url, $post_data);

        $base64_image_content = $this->data_uri($result, 'image/jpg');

        //匹配出图片的格式
        if (preg_match('/^(data:\s*image\/(\w+);base64,)/', $base64_image_content, $result)) {
            $type = $result[2];
            //$new_file = "nusoap/".date('Ymd',time())."/";
            $new_file = $unik . "qrcode";

            $new_file = $destination . "/" . $new_file . ".{$type}";
        }
        file_put_contents($new_file, base64_decode(str_replace($result[1], '', $base64_image_content)));
        return $new_file;
    }

    private function data_uri($contents, $mime)
    {

        $base64 = base64_encode($contents);

        return ('data:' . $mime . ';base64,' . $base64);
    }

    private function api_notice_increment($url, $data)
    {
        $ch = curl_init();
        $header = "Accept-Charset: utf-8";
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "POST");
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_SSL_VERIFYHOST, false);
        curl_setopt($curl, CURLOPT_HTTPHEADER, $header);
        curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (compatible; MSIE 5.01; Windows NT 5.0)');
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, 1);
        curl_setopt($ch, CURLOPT_AUTOREFERER, 1);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $tmpInfo = curl_exec($ch);

        if (curl_errno($ch)) {
            return false;
        } else {
            return $tmpInfo;
        }
    }

    private function send_post($url, $post_data, $method = 'POST')
    {
        $postdata = http_build_query($post_data);
        $options = array(
            'http' => array(
                'method' => $method, //or GET
                'header' => 'Content-type:application/x-www-form-urlencoded',
                'content' => $postdata,
                'timeout' => 15 * 60, // 超时时间（单位:s）
            ),
        );
        $context = stream_context_create($options);
        $result = file_get_contents($url, false, $context);
        return $result;
    }

    private function create_poster1($title, $place, $month, $day, $week_day, $price, $time, $qrcode, $image, $desc, $color, $miniature)
    {
        $jm = new JConfig();
        $unik = "to_del" . uniqid();
        $path_to_file = __dir__ . '/../phpqrcode/blsquare/file.svg';
        $file_contents = file_get_contents($path_to_file);

        //GESTION DU TITRE
        //Taille ideale du texte Le Loft Gentil en 30 = 237
        $place = trim($place);
        $bbox = imagettfbbox(30, 0, __dir__ . '/../phpqrcode/blsquare/Kollektif.ttf', $place);
        $width = $bbox[4] - $bbox[0];
        $font = intval(30 / ($width / 237));
        if ($font > 30) {
            $font = 30;
        }

        $search = "30.2145";
        $search2 = "salut peter";

        //$file_contents = str_replace("$search","$replace",$file_contents);
        $file_contents = str_replace("$search", "$font", $file_contents);
        $file_contents = str_replace("$search2", "$place", $file_contents);

        //GESTION DU TITRE

        //GESTION NOM DE L'EVENT SUR DEUX LIGNES
        $title = trim($title);

        $containspace = strpos($title, " ");

        $lhalf = $title;
        $rhalf = " ";
        $size = (strlen($title));

        if ($size > 17) {
            if ($containspace !== false) {
                $half = intval($size / 2);
                while (strcmp($title[$half], " ") != 0 && $half <= $size):
                    $half++;
                endwhile;
                $lhalf = trim(substr($title, 0, $half));
                $rhalf = trim(substr($title, $half, $size));
            }}

        //compare la taille de ligne du dessous et de dessus et garde en master string la string de ref
        $masterstring = $lhalf;
        if ((strlen($lhalf) < strlen($rhalf))) {$masterstring = $rhalf;}

        //on calcule la taille de la font par rapport a la sequence admise en 42.66666667 abcdefghijklm
        $refbox = imagettfbbox(43, 0, __dir__ . '/../phpqrcode/blsquare/Kollektif.ttf', "BBBBBBBBBBBB");
        $refwidth = $refbox[4] - $refbox[0];

        //on calcule la taille de labox avec le texte et on lui applique un produit encroix pour trouver la nouvel font
        $bbox = imagettfbbox(43, 0, __dir__ . '/../phpqrcode/blsquare/Kollektif.ttf', $masterstring);
        $width = $bbox[4] - $bbox[0];
        $font = intval(43 / ($width / $refwidth));

        if ($font > 43) {
            $font = 43;
        }

        if ($font < 43) {
            $decal = 275.383;
        }

        if ($font < 30) {
            $decal = 270.383;
        }

        if ($font < 20) {
            $decal = 267.383;
        }

        $decal = 275.383 - (43 - $font) / 2;

        $file_contents = str_replace("BBBBBBBBBBB", "$lhalf", $file_contents);
        $file_contents = str_replace("CCCCCCCCCC", "$rhalf", $file_contents);
        $file_contents = str_replace("42.66666667", "$font", $file_contents);
        $file_contents = str_replace("275.383", "$decal", $file_contents);

        //////////////////// ON FAIT LE CHAMP FREE
        $search = "freedomipit";
        $refbox = imagettfbbox(16, 0, __dir__ . '/../phpqrcode/blsquare/Raleway-Regular.ttf', $search);
        $refwidth = $refbox[4] - $refbox[0];
        //oncalcult la taille de labox avec le texte et on lui applique un produit encroix pour trouver la nouvel font
        $bbox = imagettfbbox(16, 0, __dir__ . '/../phpqrcode/blsquare/Raleway-Regular.ttf', $price);
        $width = $bbox[4] - $bbox[0];
        $font = intval(16 / ($width / $refwidth));

        if ($font > 16) {
            $font = 16;
        }

        $file_contents = str_replace("$search", "$price", $file_contents);
        $file_contents = str_replace("15.7656234", "$font", $file_contents);

        ///////////////////////////////////////////////////////////////////

        //date and time no need formating
        $file_contents = str_replace("vonovember", "$month", $file_contents);
        $file_contents = str_replace("tumoday", "$week_day", $file_contents);
        $file_contents = str_replace("9aw9", "$day", $file_contents);
        $file_contents = str_replace("48:12 - 23:56", "$time", $file_contents);

        $svg[1][0] = "BACDE8888888888888888884";
        $svg[2][0] = "BCDEA8888888888888888884";
        $svg[3][0] = "CDEAB8888888888888888884";
        $svg[4][0] = "DEABC8888888888888888884";
        $svg[5][0] = "EABCD8888888888888888884";
        $svg[6][0] = "ABCDE8888888888888888884";
        $svg[1][1] = 13.00000001;
        $svg[2][1] = 13.00000002;
        $svg[3][1] = 13.00000003;
        $svg[4][1] = 13.00000004;
        $svg[5][1] = 13.00000005;
        $svg[6][1] = 13.00000006;

        $fontpath = __DIR__ . '/../phpqrcode/blsquare/Raleway-Regular.ttf';
        $fontsize = 13;
        $tolerance = 3;

        $result = $this->cesure_text($svg, $desc, $fontpath, $tolerance);

        for ($boucle = 1; $boucle <= 6; $boucle++) {

            $file_contents = str_replace($svg[$boucle][0], $result[$boucle][0], $file_contents);
            //;letter-spacing:3.175px;
            $file_contents = str_replace($svg[$boucle][1] . "px", "13px;letter-spacing:" . $result[$boucle][1] . "px", $file_contents);
        }

        $file_contents = str_replace("12.990990", 13, $file_contents);

        //le contenu de levent

        /////////////////CREATE QR CODE WITH UNIK ID
        //$numero de bordel, "dossier" , nom";

        $newqr = $this->create_qr_code($this->get_path($qrcode), $jm->tmp_path . "/qrcode", "$unik");
        $file_contents = str_replace("qrcode.png", $newqr, $file_contents);

        exec("cp " . $image . " " . $jm->tmp_path . "/" . $unik . "back.png");

        $file_contents = str_replace("5D3C9FBB.png", $unik . "back.png", $file_contents);

        $file_contents = str_replace("#454fa0", "$color", $file_contents);

        $path_to_final_file = $jm->tmp_path . '/' . $unik . 'file2.svg';
        file_put_contents($path_to_final_file, $file_contents);

        $name = $unik . ".png";
//1024*862
        if ($miniature == 0) {
            
	exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 1024x862^ -gravity center -extent 1024x862 " . $jm->tmp_path . "/" . $unik . "back.png");

            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 1024 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }

        if ($miniature == 1) {
            exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 450x378^ -gravity center -extent 450x378 " . $jm->tmp_path . "/" . $unik . "back../blsquare/png");
            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 450 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }
        return $jm->tmp_path . "/" . $name;
    }

    private function create_poster2($title, $place, $month, $day, $week_day, $price, $time, $qrcode, $image, $desc, $color, $mini)
    {
        $jm = new JConfig();
        $unik = "to_del" . uniqid();

        $path_to_file = __DIR__ . '/../phpqrcode/bubble/file.svg';
        $file_contents = file_get_contents($path_to_file);

        /////////////////////////////////////////GESTION DU TITRE
        //Taille parfaite pour Montserrrat text:  Loft French Restaurant en 43   svg ref : 43.0990990

        $place = trim($place);

        $bbox = imagettfbbox(43, 0, __DIR__ . '/../phpqrcode/bubble/Montserrat-Regular.otf', $place);
        $widthplace = $bbox[4] - $bbox[0];
        $bbox = imagettfbbox(43, 0, __DIR__ . '/../phpqrcode/bubble/Montserrat-Regular.otf', "Loft French Restaurant");
        $widthperfect = $bbox[4] - $bbox[0];

        $font = intval(43 * ($widthperfect / $widthplace));
        if ($font > 43) {
            $font = 43;
        }

        $file_contents = str_replace("Le Loft", "$place", $file_contents);
        $file_contents = str_replace("43.000990", "$font", $file_contents);

        /////////////////////////GESTION DU TITRE

        ////////////////////////////////////GESTION NOM DE L'EVENT SUR DEUX LIGNES
        $title = trim($title);

        $containspace = strpos($title, " ");

        $lhalf = $title;
        $rhalf = " ";
        $size = (strlen($title));

        if ($size > 20) {
            if ($containspace !== false) {
                $half = intval($size / 2);
                while (strcmp($title[$half], " ") != 0 && $half <= $size):
                    $half++;
                endwhile;
                $lhalf = trim(substr($title, 0, $half));
                $rhalf = trim(substr($title, $half, $size));
            }}

        //compare la taille de ligne du dessous et de dessus et garde en master string la string de ref
        $masterstring = $lhalf;
        if ((strlen($lhalf) < strlen($rhalf))) {$masterstring = $rhalf;}

        //on calcule la taille de la font par rapport a la sequence admise en 80 Wine Tastin for 100
        $refbox = imagettfbbox(80, 0, __DIR__ . '/../phpqrcode/bubble/LeagueGothic-Regular.otf', "Wine Tasting for 100");
        $refwidth = $refbox[4] - $refbox[0];
        //oncalcult la taille de labox avec le texte et on lui applique un produit encroix pour trouver la nouvel font
        $bbox = imagettfbbox(80, 0, __DIR__ . '/../phpqrcode/bubble/LeagueGothic-Regular.otf', $masterstring);
        $width = $bbox[4] - $bbox[0];
        $font = intval(80 / ($width / $refwidth));

        if ($font > 80) {
            $font = 80;
        }

        $file_contents = str_replace("Wine Tasting for 100", "$lhalf", $file_contents);
        $file_contents = str_replace("un event quil est bien cool", "$rhalf", $file_contents);
        $file_contents = str_replace("80.990990", "$font", $file_contents);
        //onchange la place de la ligne en dessous que ca fasse pas trop con
        $file_contents = str_replace("799.35046", 799.35046 - (80 - $font), $file_contents);

        //////////////////////////GESTION DU TITRE

        ///////////////////////// GETSION DU PRIX eT DATE
        $search = "free";
        $file_contents = str_replace("$search", "$price", $file_contents);

        /////// GESTION DU PRIX

        //date and time no need formating
        $file_contents = str_replace("September", "$month", $file_contents);
        $file_contents = str_replace("LE", "$week_day", $file_contents);
        $file_contents = str_replace("18.990", "$day", $file_contents);
        $file_contents = str_replace("20:00-23:59", "$time", $file_contents);

        //////////////////////// GETSION PRIX ET DATE

        $svg[1][0] = "we will host a lovely party here that you will r";
        $svg[2][0] = "we will host 2 lovely party here that you will r";
        $svg[3][0] = "we will host 3 lovely party here that you will r";
        $svg[1][1] = 37.000001;
        $svg[2][1] = 37.000002;
        $svg[3][1] = 37.000003;

        $fontpath = __DIR__ . '/../phpqrcode/bubble/Gidole-Regular.ttf';
        $tolerance = 3;

        $result = $this->cesure_text($svg, $desc, $fontpath, $tolerance);

        for ($boucle = 1; $boucle <= 3; $boucle++) {
            $file_contents = str_replace($svg[$boucle][0], $result[$boucle][0], $file_contents);
            $file_contents = str_replace($svg[$boucle][1] . "px", "37px;letter-spacing:" . $result[$boucle][1] . "px", $file_contents);
        }

        $newqr = $this->create_qr_code($this->get_path($qrcode), $jm->tmp_path . "/qrcode", "$unik");
        $file_contents = str_replace("qrcode.png", $newqr, $file_contents);

        exec("cp " . $image . " " . $jm->tmp_path . "/" . $unik . "back.png");

        $file_contents = str_replace("5D3C9FBB.png", $unik . "back.png", $file_contents);

        $file_contents = str_replace("#54c1e3", "$color", $file_contents);
        $file_contents = str_replace("#54C1E3", "$color", $file_contents);

        $path_to_final_file = $jm->tmp_path . '/' . $unik . 'file2.svg';

        file_put_contents($path_to_final_file, $file_contents);

        $name = $unik . ".png";

        if ($mini == 0) {
//1024x862


	    exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 1024x862^ -gravity center -extent 1024x862 " . $jm->tmp_path . "/" . $unik . "back.png");
            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 1024 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }

        if ($mini == 1) {
            exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 450x378^ -gravity center -extent 450x378 " . $jm->tmp_path . "/" . $unik . "back.png");
            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 450 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }

        return $jm->tmp_path . "/" . $name;
    }

    private function create_poster3($title, $place, $month, $day, $week_day, $price, $time, $qrcode, $image, $desc, $color, $miniat)
    {
        $jm = new JConfig();
        $unik = "to_del" . uniqid();

        $path_to_file = __DIR__ . '/../phpqrcode/insert/file.svg';

        $file_contents = file_get_contents($path_to_file);

        /////////////////////////////////////////GESTION DU TITRE
        //titre aligne sur la droite avec suffisement de place

        $place = trim($place);
        $file_contents = str_replace("LE LOFT", strtoupper("$place"), $file_contents);

        /////////////////////////GESTION DU TITRE

        ////////////////////////////////////GESTION NOM DE L'EVENT SUR DEUX LIGNES
        $title = trim($title);

        $containspace = strpos($title, " ");

        $lhalf = $title;
        $rhalf = " ";
        $size = (strlen($title));
        $mini = 1;
        if ($size > 20) {
            $mini = 0;
            if ($containspace !== false) {
                $half = intval($size / 2);
                while (strcmp($title[$half], " ") != 0 && $half <= $size):
                    $half++;
                endwhile;
                $lhalf = trim(substr($title, 0, $half));
                $rhalf = trim(substr($title, $half, $size));
            }}

        //compare la taille de ligne du dessous et de dessus et garde en master string la string de ref
        $masterstring = $lhalf;
        if ((strlen($lhalf) < strlen($rhalf))) {$masterstring = $rhalf;}

        //on calcule la taille de la font par rapport a la sequence admise en 80 Wine Tastin for 100
        $refbox = imagettfbbox(72, 0, __DIR__ . '/../phpqrcode/insert/AlfaSlabOne-Regular.ttf', "Wine Tasting In");
        $refwidth = $refbox[4] - $refbox[0];
        //oncalcult la taille de labox avec le texte et on lui applique un produit encroix pour trouver la nouvel font
        $bbox = imagettfbbox(72, 0, __DIR__ . '/../phpqrcode/insert/AlfaSlabOne-Regular.ttf', $masterstring);
        $width = $bbox[4] - $bbox[0];
        $font = intval(80 / ($width / $refwidth));

        if ($font > 72) {
            $font = 72;
        }

        $posi = (85.92233 - (72 - $font));
        $file_contents = str_replace("85.92233", "$posi", $file_contents);

        if ($font > 50) {
            str_replace("Wine tasting In", "$lhalf", $file_contents);
        }

        if ($font > 40) {
            str_replace("Wine tasting In", "$lhalf", $file_contents);
        }

        if ($font > 30) {
            str_replace("Wine tasting In", "$lhalf", $file_contents);
        }

        if ($font > 20) {
            str_replace("Wine tasting In", "$lhalf", $file_contents);
        }

        $file_contents = str_replace("Wine tasting In", "$lhalf", $file_contents);
        $file_contents = str_replace("in Le Loft", "$rhalf", $file_contents);
        $file_contents = str_replace("72.0001", "$font", $file_contents);

        //////////////////////////GESTION DU TITRE

        if ($mini == 1) {
            $file_contents = str_replace("116.1309", "190", $file_contents);

        }

        ///////////////////////// GETSION DU PRIX eT DATE
        $search = "PRICY";
        $file_contents = str_replace("$search", strtoupper("$price"), $file_contents);

        /////// GESTION DU PRIX

        //date and time no need formating
        $file_contents = str_replace("SEPTEMBER", strtoupper("$month"), $file_contents);
        $file_contents = str_replace("WEDNESDAY", strtoupper("$week_day"), $file_contents);
        $file_contents = str_replace("4.987", "$day", $file_contents);
        $file_contents = str_replace("22:00 - 23:59", "$time", $file_contents);

        //////////////////////// GETSION PRIX ET DATE

        $desc = trim($desc);

        $svg[1][0] = "BCDEAAAAAAAAAAAAAAAAAAAAAAA";
        $svg[2][0] = "CBDEAAAAAAAAAAAAAAAAAAAAAA";
        $svg[3][0] = "DABCEAAAAAAAAAAAAAAAAAAAA";
        $svg[4][0] = "EABCDAAAAAAAAAAAAAAAAAAAA";
        $svg[5][0] = "CBEDAAAAAAAAAAAAAAAAAAAAAA";
        $svg[6][0] = "CEDBAAAAAAAAAAAAAAAAAAAAAAA";
        $svg[7][0] = "CCDBAAAAAAAAAAAAAAAAAAAAAAA";

        $svg[1][1] = 26.000001;
        $svg[2][1] = 26.000002;
        $svg[3][1] = 26.000003;
        $svg[4][1] = 26.000004;
        $svg[5][1] = 26.000005;
        $svg[6][1] = 26.000006;
        $svg[7][1] = 26.111111;

        $fontpath = __DIR__ . '/../phpqrcode/insert/Montserrat-Regular.otf';

        $tolerance = 3;

        $result = $this->cesure_text($svg, $desc, $fontpath, $tolerance);

        for ($boucle = 1; $boucle <= 6; $boucle++) {
            $file_contents = str_replace($svg[$boucle][0], $result[$boucle][0], $file_contents);
            $file_contents = str_replace($svg[$boucle][1] . "px", "26px;letter-spacing:" . $result[$boucle][1] . "px", $file_contents);
        }

        $newqr = $this->create_qr_code($this->get_path($qrcode), $jm->tmp_path . "/qrcode", "$unik");
        $file_contents = str_replace("qrcode.jpg", $newqr, $file_contents);

        exec("cp " . $image . " " . $jm->tmp_path . "/" . $unik . "back.png");

        $file_contents = str_replace("5D3C9FBB.png", $unik . "back.png", $file_contents);

        $file_contents = str_replace("#ff5555", "$color", $file_contents);
        $file_contents = str_replace("#FF5555", "$color", $file_contents);

        $path_to_final_file = $jm->tmp_path . '/' . $unik . 'file2.svg';

        file_put_contents($path_to_final_file, $file_contents);

        $name = $unik . ".png";

        if ($miniat == 0) {
            exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 669x383^ -gravity center -extent 669x383 " . $jm->tmp_path . "/" . $unik . "back.png");
            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 1024 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }

        if ($miniat == 1) {
            exec("convert " . $jm->tmp_path . "/" . $unik . "back.png -resize 293x168^ -gravity center -extent 293x168 " . $jm->tmp_path . "/" . $unik . "back.png");
            exec("inkscape -e " . $jm->tmp_path . "/" . $name . " -h 450 " . $jm->tmp_path . "/" . $unik . "file2.svg");
        }

        return $jm->tmp_path . "/" . $name;

    }

    private function cesure_text($svg, $desc, $font_path, $tolerance)
    {

        $desc = $desc . ' §V§';

        $ccs = $tolerance;
        $start = 1;

        $res_fin = $this->coupe_text($desc, $svg[$start][0], $ccs, $svg[$start][1], $font_path);

        if (strlen($res_fin[1]) <= 0) {
            $res[$start][0] = $res_fin[0];
            $res[$start][1] = $res_fin[2];

            $res[$start][0] = str_replace(" §V§", "", $res[$start][0]);
            return $res;
        }

        while (strlen($res_fin[1]) > 0 && $svg[$start][0]) {

            $res_fin = $this->coupe_text($desc, $svg[$start][0], $ccs, $svg[$start][1], $font_path);
            $res[$start][0] = $res_fin[0];
            $res[$start][1] = $res_fin[2];
            $desc = $res_fin[1];
            $start++;
        }
        $res[$start - 1][0] = str_replace(" §V§", "", $res[$start - 1][0]);

        return ($res);

    }

    //$tail: le texte a couper
    //$boite_de_texte la boite dans lequel le texte doit rentrer
    //$cesure_size la taille minmum pour couper (2 ou 3)
    //$font size, path:info sur la font de la phrase
    private function coupe_text($tail, $boite_de_texte, $cesure_size, $fontsize, $font_path)
    {

        //taille de la boite de reference
        $refbox = $this->imagettfbboxext($fontsize, 0, $font_path, $boite_de_texte);
        $taille_ref = $refbox['width'];
        //initialise la partie gauche en chaine vide
        $left_part = "";

        while (strstr(ltrim($tail), " ")) {
            $head = strtok($tail, " "); //prend la tete
            $tail = strstr(ltrim($tail), " "); //creer la queue
            $length = strlen($head); //taille de la tete
            $cm = $cesure_size; //initialise la cesure

            if ($length > $cm) { //si la tete est plus grande que la cesure
                $i = $cm + 1;
                while (($i) < $length) {
                    //on coupe le mot et si la partie droite est plus grande que la cesure
                    if (strlen(substr($head, $i, $length)) >= $cm) { //on test
                        $res = $this->is_frame($left_part, $left_part . " " . substr($head, 0, $i - 1) . "-", $left_part . " " . substr($head, 0, $i) . "-", $taille_ref, $fontsize, $font_path);
                        //si test positif
                        if ($res) {
                            if ($res[1] == -1) {return array($res[0], ltrim($head . $tail), $res[2]);}
                            if ($res[1] == 0) {return array($res[0], ltrim(substr($head, $i - 1, $length) . $tail), $res[2]);}
                            if ($res[1] == 1) {return array($res[0], ltrim(substr($head, $i, $length) . $tail), $res[2]);}
                        }
                    }
                    $i++;
                }
            }

            //cas ou on ne peut pas couper le mot
            $res = $this->is_frame("", $left_part, $left_part . " " . $head, $taille_ref, $fontsize, $font_path);
            if ($res) {
                if ($res[1] == 1) {return array($res[0], $tail, $res[2]);}
                if ($res[1] == 0) {return array($res[0], $head . $tail, $res[2]);}
            }

            //on a fini de tester et ca n'a rien donne, on coller la dernier mot a la partie gauche
            //et on continue
            if ($left_part !== "") {$left_part = $left_part . " " . $head;}
            if ($left_part == "") {$left_part = $head;}
        }

        //Le texte est juste plus petit que le moule
        $head = strtok($tail, " ");
        return array(trim($left_part . $tail), "", $res[2]);
    }

    // is_frame teste si min med et big sont l'encadrement ideal pour une taille re
    public function is_frame($min, $med, $big, $ref, $fontsize, $font_path)
    {

        //on nettoye les chaines, pas trop au niveau algo a ameliorer
        $min = trim($min);
        $med = trim($med);
        $big = trim($big);

        //generation des boites de fonts
        $min_box = $this->imagettfbboxext($fontsize, 0, $font_path, $min);
        $med_box = $this->imagettfbboxext($fontsize, 0, $font_path, $med);
        $big_box = $this->imagettfbboxext($fontsize, 0, $font_path, $big);

        //calcul taill
        //$taille_min= abs($min_box[4] - $min_box[0]);
        //$taille_med= abs($med_box[4] - $med_box[0]);
        //$taille_big= abs($big_box[4] - $big_box[0]);

        //calcul taille
        $taille_min = ($min_box['width']);
        $taille_med = ($med_box['width']);
        $taille_big = ($big_box['width']);

        //Calcult des ecarts entre taille et reference
        $ecart1 = ($ref - $taille_min);
        $ecart2 = ($ref - $taille_med);
        $ecart3 = ($ref - $taille_big);

        //Si on a un encadrement ou une exactitude
        //exactitude un des box fait la meme taille que la reference
        //encadrement la petite box est trop petite(ecart positif) et la grande trop grande(ecart negatif)
        //il y a forcement une des trois box qui fait la bonne taille, on retourne la plus petite
        //et one informe la function appelante de notre choix

        if ($ecart1 == 0 || $ecart2 == 0 || $ecart3 == 0 || ($ecart1 >= 0 && $ecart3 <= 0)) {
            if (abs($ecart1) < abs($ecart2) && abs($ecart1) < abs($ecart3)) {
                return array($min, -1, -0.75 * ($taille_min - $ref) / (strlen($min) - 1));}
            if (abs($ecart2) < abs($ecart3) && abs($ecart2) < abs($ecart3)) {
                return array($med, 0, -0.75 * ($taille_med - $ref) / (strlen($med) - 1));}
            if (abs($ecart3) < abs($ecart1) && abs($ecart3) < abs($ecart2)) {
                return array($big, +1, -0.75 * ($taille_big - $ref) / (strlen($big) - 1));}
        }

    }

    private function imagettfbboxext($size, $angle, $fontfile, $text)
    {
        /*this function extends imagettfbbox and includes within the returned array
        the actual text width and height as well as the x and y coordinates the
        text should be drawn from to render correctly.  This currently only works
        for an angle of zero and corrects the issue of hanging letters e.g. jpqg*/
        $bbox = imagettfbbox($size, $angle, $fontfile, $text);

        //calculate x baseline
        if ($bbox[0] >= -1) {
            $bbox['x'] = abs($bbox[0] + 1) * -1;
        } else {
            //$bbox['x'] = 0;
            $bbox['x'] = abs($bbox[0] + 2);
        }

        //calculate actual text width
        $bbox['width'] = abs($bbox[2] - $bbox[0]);
        if ($bbox[0] < -1) {
            $bbox['width'] = abs($bbox[2]) + abs($bbox[0]) - 1;
        }

        //calculate y baseline
        $bbox['y'] = abs($bbox[5] + 1);

        //calculate actual text height
        $bbox['height'] = abs($bbox[7]) - abs($bbox[1]);
        if ($bbox[3] > 0) {
            $bbox['height'] = abs($bbox[7] - $bbox[1]) - 1;
        }

        return $bbox;
    }

    public function qrcode()
    {
        $jm = new JConfig();

        $add = $_GET['add'];
        $id = $_GET['id'];

        if ($id) {
            $file = $this->create_qr_code($this->get_path($id), $jm->tmp_path . "/qrcode", random_int(10000, 10000000));
        }
        if ($add) {
            $add = str_replace('\'', '', $add);
            $file = $this->create_qr_code($add, $jm->tmp_path . "/qrcode", random_int(10000, 10000000));
        }
        header("Content-Type: image/png");
        header("Content-Length: " . filesize($file));
        readfile($file);

    }

    public function miniatures()
    {
        $id = $_GET['id'];
        $urls = array();

        for ($i = 1; $i < 4; $i++) {
            $form = $this->init_fields($id, $i);

            $tab[0][0] = $form['inputs'][0]['value']; //title
            $tab[1][0] = $form['inputs'][7]['value']; //description
            $tab[2][0] = $form['inputs'][1]['value']; //price
            $tab[3][0] = $form['inputs'][2]['value']; //location place
            $tab[4][0] = $form['inputs'][3]['value']; //month
            $tab[5][0] = $form['inputs'][4]['value']; //day
            $tab[6][0] = $form['inputs'][5]['value']; //wday
            $tab[7][0] = $form['inputs'][6]['value']; //time
            $tab[8][0] = $this->basePath . str_replace($this->urlApi, '', $form['pictures'][0]); //image
            $tab[9][0] = '#4878c0'; //color

            $file = $this->generate_poster($tab, $id, $i, 1);
            $urls[] = $this->urlApi . str_replace($this->basePath, '', $file);
        }
        echo json_encode(array('success' => true, 'obj' => array('urls' => $urls)), JSON_UNESCAPED_UNICODE);
    }
}

function clean($n)
{
    return $n[0];
}
