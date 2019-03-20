<?php
class Ticket extends DefaultClass
{
    public function getAll()
    {
        $userid = $_GET['id'];
        
        $this->populate();

        $sql = "select * from bak_we_ticket_ticket as  t WHERE userid = " . $userid . ";";
        $result = $this->conn->query($sql);
        if (!$result) {return -1;}
        
        $expired = array();
        $rewardka = array();
        $coupon = array();
        $buyTickets = array();
        
        while ($row = $result->fetch_assoc()) {
            $sql2 = "select * from bak_we_ticket_matrice as t
            LEFT JOIN bak_content as c ON t.related_entry = c.id
            WHERE ticketid = " . $row[matrix_id] . ";";
            $result2 = $this->conn->query($sql2);
            $matrix = $result2->fetch_assoc();
            
            $tmp = array();
            $tmp['id'] = $row['ticketid'];
            $tmp['title'] = $matrix['title_ticket'];
            $tmp['image'] = $this->urlApi . 'ticket/raw_design/' . $row[tickename];
            $tmp['listing'] = array();
            $tmp['listing']['id'] = $matrix[related_entry];
            $tmp['listing']['title'] = $matrix['title'];
            if ($matrix['catid'] == 95) {
                $tmp['listing']['type'] = 'place';
            } else {
                $tmp['listing']['type'] = 'event';
            }
            $tmp['id'] = $row['ticketid'];
            $tmp['expire'] = $row[expiry];
            
            if ($row[status] > 0) {$tickcond = " - You still have " . $row[status] . " ticket(s)";}
            $tmp['condition'] = $matrix[conditions] . $tickcond;
            $tickcond = "";
            
            if ($row[status] != 0 && (strtotime($row[expiry]) > strtotime(now))) {
                if ($row[point_toget] > 0) {
                    $tmp['points'] = $row[reachPoint] . "/" . $row[point_toget];
                    $rewardka[] = $tmp;
                } elseif ($matrix['price'] > 0) {
                    $tmp['price'] = $matrix['price'];
                    $buyTickets[] = $tmp;
                } else {
                    $coupon[] = $tmp;
                }
            }
        }

        $result->free();

        $resu['fidelity'] = $rewardka;
        $resu['tickets'] = $coupon;
        $resu['expired'] = $expired;
        $resu['buyTickets'] = $buyTickets;
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($resu)), JSON_UNESCAPED_UNICODE);
    }

    public function generateQr()
    {
        $ticketid = $_GET['id'];
        //$unik="to_del".uniqid();

        $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";
        $result = $this->conn->query($sql);

        if (!$result) {return -1;}

        $row = $result->fetch_assoc();
        if (!$row) {return -1;}

        $unik = "to_del" . $row[wecheck];

        if (($row[filename]) == ($row[wecheck])) {
            $url = $this->urlApi . "ticket/tmp_qrcode/" . $unik . "result.png";
            echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        } else {

            QRcode::png($this->urlApi . 'api.php?object=ticket&action=scan&id=' . $ticketid . '&code=' . $row[wecheck], 'ticket/tmp_qrcode/' . $unik . 'qr.png', 'L', 4, 1);

            //exec("convert ticket/tmp_qrcode/".$unik."qr.png -resize 120x120 convert ticket/tmp_qrcode/".$unik."qr.png");

            exec("convert ticket/raw_design/" . $row[tickename] . " -page +540+220 ticket/tmp_qrcode/" . $unik . "qr.png -flatten ticket/tmp_qrcode/" . $unik . "result.png");

            if ($row[point_toget] > 0) {
                $goed = $row[point_reddemed];
                $togo = $row[point_toget] - $row[point_reddemed];
                $placetogo = $goed * 63 + 13;
                if ($goed > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +10+10 ticket/raw_design/go" . $goed . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
                if ($togo > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +" . $placetogo . "+10 ticket/raw_design/off" . $togo . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
            }

            $result->free();
            $updatedb = "UPDATE bak_we_ticket_ticket SET filename=wecheck WHERE ticketid=" . $ticketid . ";";
            $this->conn->query($updatedb);

            $url = $this->urlApi . "ticket/tmp_qrcode/" . $unik . "result.png";
            echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        }
    }

    public function generateQrImage()
    {
        $ticketid = $_GET['id'];
        //$unik="to_del".uniqid();

        $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";
        $result = $this->conn->query($sql);

        if (!$result) {return -1;}

        $row = $result->fetch_assoc();
        if (!$row) {return -1;}

        $unik = "to_del" . $row[wecheck];

        if (($row[filename]) == ($row[wecheck])) {
            $url = $this->urlApi . "ticket/tmp_qrcode/" . $unik . "qr.png";
            return $url;
        } else {

            QRcode::png($this->urlApi . 'api.php?object=ticket&action=scan&id=' . $ticketid . '&code=' . $row[wecheck], 'ticket/tmp_qrcode/' . $unik . 'qr.png', 'L', 4, 1);

            //exec("convert ticket/tmp_qrcode/".$unik."qr.png -resize 120x120 convert ticket/tmp_qrcode/".$unik."qr.png");

            exec("convert ticket/raw_design/" . $row[tickename] . " -page +540+220 ticket/tmp_qrcode/" . $unik . "qr.png -flatten ticket/tmp_qrcode/" . $unik . "result.png");

            if ($row[point_toget] > 0) {
                $goed = $row[point_reddemed];
                $togo = $row[point_toget] - $row[point_reddemed];
                $placetogo = $goed * 63 + 13;
                if ($goed > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +10+10 ticket/raw_design/go" . $goed . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
                if ($togo > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +" . $placetogo . "+10 ticket/raw_design/off" . $togo . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
            }

            $result->free();
            $updatedb = "UPDATE bak_we_ticket_ticket SET filename=wecheck WHERE ticketid=" . $ticketid . ";";
            $this->conn->query($updatedb);

            $url = $this->urlApi . "ticket/tmp_qrcode/" . $unik . "qr.png";
            return $url;
        }
    }

    public function populate($uid = null)
    {
        if ($uid) {
            $userid = $uid;
        } else {
            $userid = $_GET['id'];
        }

        $sql = "SELECT * FROM `bak_fields_values` WHERE `item_id` LIKE '" . $userid . "'";
        $result = $this->conn->query($sql);
        if (!$result) {
            return -1;
        } else {
            $row = $result->fetch_assoc();
            if (!$row) {
                return -1;
            }
        }

        $update = "INSERT INTO `bak_we_ticket_users`(`id`, `type`) VALUES (" . $userid . ",1)";

        $this->conn->query($update);
        $update = "UPDATE `bak_we_ticket_users` SET visit=visit+1,`lastvisit`=CURRENT_TIMESTAMP WHERE id = " . $userid;

        $this->conn->query($update);

        $sql = "select * from bak_we_ticket_users where (type=1 OR type = 2) AND id = " . $userid . ";";

        $result = $this->conn->query($sql);

        if (!$result) {
            return -1;}

        $row = $result->fetch_assoc();

        if (!$row) {
            return -1;
        }

        $sql = "insert into bak_we_ticket_ticket (`wecheck`, tickename, `userid`,`matrix_id`,`expiry` ,`status`, point_toget, point_reddemed)
        SELECT  LEFT(UUID(),32),MATRICE.design," . $userid . ",MATRICE.ticketid,
        CASE WHEN MATRICE.day_before_expiration >=0 THEN CURRENT_DATE+INTERVAL MATRICE.day_before_expiration DAY
        ELSE MATRICE.fixed_date_expiration END ,
        MATRICE.ticket_qttperuser,MATRICE.point_toget,0 FROM bak_we_ticket_matrice MATRICE
        WHERE MATRICE.ticketid NOT IN(SELECT ticket.matrix_id FROM bak_we_ticket_ticket ticket WHERE ticket.userid=" . $userid . ")
        AND MATRICE.ticket_qttperuser !=0 AND MATRICE.ticket_type NOT LIKE 'sell'";

        $this->conn->query($sql);

        $result->free();
    }

    public function get()
    {
        // $userId = $this->getUserUID();

        $ret = array();

        $sql = "select * from bak_we_ticket_ticket as  t WHERE ticketid = " . $_GET['id'] . ";";
        // if ($userId > 0) {
        //     $result = $this->conn->query($sql);
        //     $row = $result->fetch_assoc();
        //     $sql = 'SELECT * FROM `bak_we_ticket_matrice` WHERE ticketid = ' . $row['matrix_id'];
        //     $result = $this->conn->query($sql);
        //     $row = $result->fetch_assoc();
        //     $sql = "select * from bak_we_ticket_ticket as  t WHERE matrix_id = " . $row['ticketid'] . " AND userid = " . $userId . ";";
        // }

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $sql2 = "select * from bak_we_ticket_matrice as t
            LEFT JOIN bak_content as c ON t.related_entry = c.id
            WHERE ticketid = " . $row[matrix_id] . ";";
            $result2 = $this->conn->query($sql2);
            $matrix = $result2->fetch_assoc();

            $ret['id'] = $row['ticketid'];
            $ret['title'] = $matrix['title_ticket'];
            $ret['image'] = $this->urlApi . 'ticket/raw_design/' . $row[tickename];
            $ret['listing'] = array();
            $ret['listing']['id'] = $matrix[related_entry];
            $ret['listing']['title'] = $matrix['title'];
            if ($matrix['catid'] == 95) {
                $ret['listing']['type'] = 'place';
            } else {
                $ret['listing']['type'] = 'event';
            }
            $ret['id'] = $row['ticketid'];
            $ret['expire'] = $row[expiry];

            $ret['still'] = $row['status'] - 1;
            if ($row[status] > 0) {$tickcond = " - You still have " . $row[status] . " ticket(s)";}
            $ret['condition'] = $matrix[conditions] . $tickcond;
            $tickcond = "";

            if ($row[status] != 0 && (strtotime($row[expiry]) > strtotime(now))) {
                if ($row[point_toget] > 0) {
                    $ret['points'] = $row[reachPoint] . "/" . $row[point_toget];
                } else {
                    $ret['price'] = $matrix['price'];
                }
            }

            $ret['qrImage'] = $this->generateQrImage();
        }
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function scan()
    {
        header("content-type:text/html; charset=utf8");

        $ticketid = $_GET['id'];
        $code = $_GET['code'];

        $html = '
            </<!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8" />
                    <title>QR code</title>
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                </head>
                <body style="background: #f2f2f2">
                    <div style="text-align:center;margin-top:50px;font-family: Helvetica;line-height: 22px;">';

        //debut de validation de l'user
        $theowner = $this->get_owner($ticketid);

        if (isset($_GET["userid"])) {
            $this->set_cookie($_GET['userid'], $_GET['secret']);
            if ($this->get_cookie($theowner) != 1) {
                header('Location: ' . $this->urlApi . 'api.php?object=ticket&action=scan&id=' . $_GET['id'] . '&code=' . $_GET['code'] . '');
            }
        }

        $own = $this->get_cookie($theowner);
        if ($own < 0) {

            $html .= '<form action="/api.php" method="GET">
                        <input name="userid"/>
                        <br/>
                        <input name="secret" type="password"/>
                        <br/>
                        <button>Login</button>
                        <input type="hidden" name="object" value="ticket">
                        <input type="hidden" name="action" value="scan">
                        <input type="hidden" name="id" value="' . $ticketid . '">
                        <input type="hidden" name="code" value="' . $code . '">
                        </form>';
        } elseif ($own == 1) {
            $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";
            $result = $this->conn->query($sql);
            if (!$result) {
                $html .= "That ticket is invalid!/这张票券无效！</br>";
            } else {
                $row = $result->fetch_assoc();
                if (!$row) {
                    $html .= "That ticket is invalid!/这张票券无效！</br>";
                } elseif ($code != $row[wecheck]) {
                    $html .= "Please refresh your ticket QRCODE./请刷新您票券的二维码。</br>";
                } elseif ($row[status] == 0) {
                    $html .= "That ticket has already been used./该票券已经被使用过。</br>";
                } elseif (strtotime($row[expiry]) < strtotime(now)) {
                    $html .= "Sorry but that ticket expired the " . $row[expiry] . ", please contact Mike on WeChat: tianjinexpats for complain./很抱歉，这张票券已在" . $row[expiry] . "失效，请通过微信联系Mike：tianjinexpats。</br>";
                } elseif ($row[point_toget] > 0 && $row[point_reddemed] == $row[point_toget]) {
                    $used = "UPDATE bak_we_ticket_ticket SET status=status-1, point_reddemed=0,wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    $result = $this->conn->query($used);
                    $html .= "Please enjoy your free gift, your point card is reset to 0./请领取你的免费礼品，您的点卡已经重置为0。</br>";
                    $this->next_generation($ticketid);
                } elseif ($row[point_toget] > 0 && $row[point_reddemed] != $row[point_toget]) {
                    $used = "UPDATE bak_we_ticket_ticket SET point_reddemed=point_reddemed+1,wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    $result = $this->conn->query($used);
                    $resttoget = $row[point_toget] - $row[point_reddemed] - 1;
                    $html .= "We have well noted your patronage still " . $resttoget . " to go for your gift./我们看到您仍需要645645次打卡记录来获得礼品。</br>";
                    $this->next_generation($ticketid);
                } else {
                    $used = "UPDATE bak_we_ticket_ticket SET status=status-1, wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    if ($row[status] < 0) {
                        $msgcust = "We hope to see you soon again./我们希望再次见到您。";
                    } elseif ($row[status] > 0) {
                        $msgcust = "We hope to see you soon again, you still have" . ($row[status] - 1) . "ticket(s) to use/我们希望再次见到您，您仍需要" . ($row[status] - 1) . "次打卡记录。";
                    }
                    $result = $this->conn->query($used);
                    $html .= "Thank you very much for your patronage./感谢您本次打卡 " . $msgcust . "。</br>";
                    $this->next_generation($ticketid);
                }
            }
        }
        $html .= '</div></body></html>';
        echo $html;
    }

    public function buy()
    {
        if (isset($_POST['nb'])) {
            $nb = $_POST['nb'];
        } else {
            $nb = 1;
        }
        $ids = array();
        for ($i = 0; $i < $nb; $i++) {
            $sql = "INSERT INTO bak_we_ticket_ticket(`wecheck`, tickename, `userid`,`matrix_id`,`expiry` ,`status`, `filename`, `deleted_by_user`, `point_toget`, `point_reddemed`, `date`)
        SELECT  LEFT(UUID(),32), '" . $_POST['design'] . "', " . $_POST['userid'] . ", " . $_POST['ticketid'] . ", '" . $_POST['fixed_date_expiration'] . "', 1, '" . $_POST['design'] . "', 0, 0, 0, '" . date('Y-m-d H:i:s', $_POST['timeStamp']) . "';";

            $this->conn->query($sql);

            $ids[] = $this->conn->insert_id;
        }

        if (empty($ids)) {
            echo json_encode(array('success' => false, 'obj' => ['error' => 'no insert']), JSON_UNESCAPED_UNICODE);
        } else {
            echo json_encode(array('success' => true, 'obj' => ['id' => $ids]), JSON_UNESCAPED_UNICODE);
        }
    }

    public function prepaid()
    {
        $tools = new JsApiPay();
        $input = new WxPayUnifiedOrder();

        $input->SetBody("Ticket" . $_POST['title']);
        $input->SetAttach("Ticket - " . $_POST['title']);
        $input->SetOut_trade_no(WxPayConfig::MCHID . date("YmdHis"));
        $input->SetTotal_fee($_POST['price']+"");
        $input->SetTime_start(date("YmdHis"));
        $input->SetTime_expire(date("YmdHis", time() + 30000));
        $input->SetGoods_tag("Ticket - " . $_POST['title']);
        $input->SetNotify_url("http://paysdk.weixin.qq.com/example/notify.php");
        $input->SetTrade_type("JSAPI");
        $input->SetOpenid($_POST['openid']);

        $order = WxPayApi::unifiedOrder($input);
        $jsApiParameters = $tools->GetJsApiParameters($order);
        echo ($jsApiParameters);
    }

    private function next_generation($ticketid)
    {

        $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";
        $result = $this->conn->query($sql);

        if (!$result) {return -1;}

        $row = $result->fetch_assoc();
        if (!$row) {return -1;}

        $unik = "to_del" . $row[wecheck];

        if (($row[filename]) == ($row[wecheck])) {
        } else {

            QRcode::png($this->urlApi . 'api.php?object=ticket&action=scan&id=' . $ticketid . '&code=' . $row[wecheck], 'ticket/tmp_qrcode/' . $unik . 'qr.png', 'L', 4, 1);

            exec("convert ticket/raw_design/" . $row[tickename] . " -page +540+220 ticket/tmp_qrcode/" . $unik . "qr.png -flatten ticket/tmp_qrcode/" . $unik . "result.png");

            if ($row[point_toget] > 0) {
                $goed = $row[point_reddemed];
                $togo = $row[point_toget] - $row[point_reddemed];
                $placetogo = $goed * 63 + 13;
                if ($goed > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +10+10 ticket/raw_design/go" . $goed . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
                if ($togo > 0) {
                    exec("convert ticket/tmp_qrcode/" . $unik . "result.png -page +" . $placetogo . "+10 ticket/raw_design/off" . $togo . ".png -flatten ticket/tmp_qrcode/" . $unik . "result.png");
                }
            }

            $result->free();
            $updatedb = "UPDATE bak_we_ticket_ticket SET filename=wecheck WHERE ticketid=" . $ticketid . ";";
            $this->conn->query($updatedb);

        }

    }

    //revnoie 1 si le cookie est present et valide -1 sinon
    private function get_cookie($ownerid)
    {

        $cookie_name = 'tianjinexpatsticket';

        $getpasswd = "SELECT secret FROM `bak_we_ticket_owners` WHERE id =" . $ownerid . ";";
        $res4545 = $this->conn->query($getpasswd);

        if (!$res4545) {
            return -1;
        }

        $row4545 = $res4545->fetch_assoc();
        if (!$row4545) {
            return -2;
        }

        $security = $row4545[secret] . $ownerid;

        if (!isset($_COOKIE[$cookie_name])) {
            return -1;
        } elseif (($_COOKIE[$cookie_name]) == $security) {
            return 1;
        } else {
            return -1;
        }
    }

    private function get_owner($ticketnb)
    {
        $getown = "SELECT owner FROM `bak_we_ticket_matrice` MATRICE , bak_we_ticket_ticket TICKET   WHERE MATRICE.ticketid = TICKET.matrix_id AND TICKET.ticketid = " . $ticketnb . ";";
        if (($this->conn->query($getown))->fetch_assoc()[owner]) {return ($this->conn->query($getown))->fetch_assoc()[owner];} else {return -1;}
    }

    //prends un couple $user/$passwd et revnoie 1 si cookie mis -1 sinon
    private function set_cookie($ownerid, $passwd)
    {
        if (!is_numeric($ownerid)) {
            return -1;
        }

        $getpasswd = "SELECT secret FROM `bak_we_ticket_owners` WHERE id =" . $ownerid . ";";
        $res4545 = $this->conn->query($getpasswd);
        if (!$res4545) {
            return -1;
        }

        $row4545 = $res4545->fetch_assoc();
        if (!$row4545) {
            return -1;
        }
        if ($row4545[secret] == $passwd) {
            $cookie_name = 'tianjinexpatsticket';
            $cookie_value = $passwd . $ownerid;
            setcookie($cookie_name, $cookie_value, time() + (86400 * 30), '/');
            return 1;
        }
        return -1;
    }

}
