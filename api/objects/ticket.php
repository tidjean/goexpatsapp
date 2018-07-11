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

        $icoupon = 0;
        $irewardka = 0;
        $iticket = 0;
        $iexpired = 0;

        while ($row = $result->fetch_assoc()) {
            $sql2 = "select * from bak_we_ticket_matrice as t
            LEFT JOIN bak_content as c ON t.related_entry = c.id
            WHERE ticketid = " . $row[matrix_id] . ";";
            $result2 = $this->conn->query($sql2);
            $matrix = $result2->fetch_assoc();

            if ($row[status] == 0 || (strtotime($row[expiry]) < strtotime(now))) {
                $expired[$iexpired]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/' . $row[tickename];
                $expired[$iexpired]['listing'] = array();
                $expired[$iexpired]['listing']['id'] = $matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $expired[$iexpired]['listing']['type'] = 'place';
                } else {
                    $expired[$iexpired]['listing']['type'] = 'event';
                }
                $expired[$iexpired]['id'] = $row['ticketid'];
                $expired[$iexpired]['expire'] = $row[expiry];
                $expired[$iexpired]['condition'] = $matrix[conditions];

                $iexpired++;
            } else if ($row[point_toget] > 0) {
                //case of cumulative cards
                $rewardka[$irewardka]['id'] = $row['ticketid'];
                $rewardka[$irewardka]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/' . $row[tickename];
                // $rewardka[$irewardka]['link'] = $this->generateQr($row['ticketid']);
                $rewardka[$irewardka]['listing'] = array();
                $rewardka[$irewardka]['listing']['id'] = $matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $rewardka[$irewardka]['listing']['type'] = 'place';
                } else {
                    $rewardka[$irewardka]['listing']['type'] = 'event';
                }
                $rewardka[$irewardka]['expire'] = $row[expiry];
                $rewardka[$irewardka]['points'] = $row[point_reddemed] . "/" . $row[point_toget];
                $rewardka[$irewardka]['condition'] = $matrix[conditions];
                $irewardka++;
            } else if ($row[status] < 0) {
                $coupon[$icoupon]['id'] = $row['ticketid'];
                $coupon[$icoupon]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/' . $row[tickename];
                // $coupon[$icoupon]['link'] = $this->generateQr($row['ticketid']);
                $coupon[$icoupon]['listing'] = array();
                $coupon[$icoupon]['listing']['id'] = $matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $coupon[$icoupon]['listing']['type'] = 'place';
                } else {
                    $coupon[$icoupon]['listing']['type'] = 'event';
                }
                $coupon[$icoupon]['expire'] = $row[expiry];
                $coupon[$icoupon]['condition'] = $matrix[conditions];
                $icoupon++;
            }

            if ($row[status] > 0) {
                $coupon[$icoupon]['id'] = $row['ticketid'];
                $coupon[$icoupon]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/' . $row[tickename];
                // $coupon[$icoupon]['link'] = $this->generateQr($row['ticketid']);
                $coupon[$icoupon]['listing'] = array();
                $coupon[$icoupon]['listing']['id'] = $matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $coupon[$icoupon]['listing']['type'] = 'place';
                } else {
                    $coupon[$icoupon]['listing']['type'] = 'event';
                }
                $coupon[$icoupon]['expire'] = $row[expiry];
                $coupon[$icoupon]['condition'] = $matrix[conditions];
                $coupon[$icoupon]['status'] = $row[status];
                $icoupon++;
            }
        }

        $result->free();

        $resu['fidelity'] = $rewardka;
        $resu['tickets'] = $coupon;
        $resu['expired'] = $expired;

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
            $url = "https://www.tianjinexpats.com/ticket/tmp_qrcode/" . $unik . "result.png";
            echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        } else {

            QRcode::png('https://www.tianjinexpats.com/api.php?object=ticket&action=scan&id=' . $ticketid . '&code=' . $row[wecheck], 'ticket/tmp_qrcode/' . $unik . 'qr.png', 'L', 4, 1);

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

            $url = "https://www.tianjinexpats.com/ticket/tmp_qrcode/" . $unik . "result.png";
            echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        }
    }

    public function populate()
    {
        $userid = $_GET['id'];

        $this->conn->query("SET NAMES 'utf8'");

        $update = "INSERT INTO `bak_we_ticket_users`(`id`, `type`)
        select `item_id`,1 from bak_fields_values
        where `item_id`
        NOT IN (SELECT ID FROM bak_we_ticket_users WHERE 1);";

        $this->conn->query($update);
<<<<<<< 650bf10a6e8394a7ea90b80f2698cfc1fdb52766

        $sql = "select * from bak_we_ticket_users where type=1 AND id = " . $userid . ";";
=======
        
        $sql= "select * from bak_we_ticket_users where type=2 AND id = ". $userid.";";
>>>>>>> betatestpeterandytidjean.

        $result = $this->conn->query($sql);

        if (!$result) {return -1;}

        $row = $result->fetch_assoc();

        if (!$row) {return -1;}

        $sql = "insert into bak_we_ticket_ticket (`wecheck`, tickename, `userid`,`matrix_id`,`expiry` ,`status`, point_toget, point_reddemed)
        SELECT  LEFT(UUID(),32),MATRICE.design," . $userid . ",MATRICE.ticketid,
        CASE WHEN MATRICE.day_before_expiration >=0 THEN CURRENT_DATE+INTERVAL MATRICE.day_before_expiration DAY
        ELSE MATRICE.fixed_date_expiration END ,
        MATRICE.ticket_qttperuser,MATRICE.point_toget,0 FROM bak_we_ticket_matrice MATRICE
        WHERE MATRICE.ticketid NOT IN(SELECT ticket.matrix_id FROM bak_we_ticket_ticket ticket WHERE ticket.userid=" . $userid . ")
        AND MATRICE.ticket_qttperuser !=0";

        $this->conn->query($sql);

        $result->free();
    }

    public function get()
    {
        $ret = array();
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function scan()
    {
        $ticketid = $_GET['id'];
        $code = $_GET['code'];

        $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";

        echo '<html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1">
        </head>
        <body style="background: #f2f2f2">
        <div style="text-align:center;margin-top:50px;font-family: Helvetica;line-height: 22px;">';
//debut de validation de l'user

        $theowner = $this->get_owner($ticketid);

        if ($this->get_cookie($theowner) == -1) {

//afficher une boite qui boucle qui demande username et passwrd jusquq ce que ce soit bon
            /////////////////////////////////////////////
            //la fonction set_cookie te renvoie 1 si le couple user/password est bon -1 dans tous les autres cas
            //soit on peut l'affchier a l'infini avec username:     password:   et une ok box. soit on DIE apres N coups je te laisse voir
            //pour l'instant le coupe mdp/user valide est 554/tcheqca

            $this->set_cookie("554", "tcheqca");
///////////////////////////////////////////////////

        }

//user valide on continue

        if ($this->get_cookie($theowner) == 1) {

            $result = $this->conn->query($sql);
            if (!$result) {
                echo "That ticket is invalid.</br>";
            } else {
                $row = $result->fetch_assoc();
                if (!$row) {
                    echo "That ticket is invalid!</br>";
                } elseif ($code != $row[wecheck]) {
                    echo "Please refresh your ticket QRCODE</br>";
                } elseif ($row[status] == 0) {
                    echo "That ticket has already been used</br>";
                } elseif (strtotime($row[expiry]) < strtotime(now)) {
                    echo "Sorry but that ticket expired the " . $row[expiry] . ", please contact Mike on WeChat: tianjinexpats for complain</br>";
                } elseif ($row[point_toget] > 0 && $row[point_reddemed] == $row[point_toget]) {
                    $used = "UPDATE bak_we_ticket_ticket SET status=status-1, point_reddemed=0,wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    $result = $this->conn->query($used);
                    echo "Please enjoy your free gift, your point card is reset to 0</br>";
                    $this->next_generation($ticketid);
                } elseif ($row[point_toget] > 0 && $row[point_reddemed] != $row[point_toget]) {
                    $used = "UPDATE bak_we_ticket_ticket SET point_reddemed=point_reddemed+1,wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    $result = $this->conn->query($used);
                    $resttoget = $row[point_toget] - $row[point_reddemed] - 1;
                    echo "We have well noted your patronage still " . $resttoget . " to go for your gift</br>";
                    $this->next_generation($ticketid);
                } else {
                    $used = "UPDATE bak_we_ticket_ticket SET status=status-1, wecheck=LEFT(UUID(),32) WHERE ticketid =" . $ticketid . " and status !=0;";
                    if ($row[status] < 0) {
                        $msgcust = "We hope to see you soon again";
                    } elseif ($row[status] > 0) {
                        $msgcust = "We hope to see you soon again, you still have" . ($row[status] - 1) . "ticket(s) to use";
                    }
                    $result = $this->conn->query($used);
                    echo "Thank you very much for your patronage" . $msgcust . "</br>";
                    $this->next_generation($ticketid);
                }
            }

            echo '</div></body></html>';

        }
    }

    public function next_generation($ticketid)
    {

        $sql = "select * from bak_we_ticket_ticket where ticketid = " . $ticketid . ";";
        $result = $this->conn->query($sql);

        if (!$result) {return -1;}

        $row = $result->fetch_assoc();
        if (!$row) {return -1;}

        $unik = "to_del" . $row[wecheck];

        if (($row[filename]) == ($row[wecheck])) {
        } else {

            QRcode::png('https://www.tianjinexpats.com/api.php?object=ticket&action=scan&id=' . $ticketid . '&code=' . $row[wecheck], 'ticket/tmp_qrcode/' . $unik . 'qr.png', 'L', 4, 1);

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

        }

    }

//revnoie 1 si le cookie est present et valide -1 sinon
    public function get_cookie($ownerid)
    {
        $cookie_name = 'tianjinexpatsticket';
        if (!isset($_COOKIE[$cookie_name])) {
            return -1;} elseif (($_COOKIE[$cookie_name]) == $ownerid) {return 1;} else {return -1;}

    }

    public function get_owner($ticketnb)
    {
        $getown = "SELECT owner FROM `bak_we_ticket_matrice` MATRICE , bak_we_ticket_ticket TICKET   WHERE MATRICE.ticketid = TICKET.matrix_id AND TICKET.ticketid = " . $ticketnb . ";";
        if (($this->conn->query($getown))->fetch_assoc()[owner]) {return ($this->conn->query($getown))->fetch_assoc()[owner];} else {return -1;}

    }

//prends un couple $user/$passwd et revnoie 1 si cookie mis -1 sinon
    public function set_cookie($ownerid, $passwd)
    {
        $getpasswd = "SELECT secret FROM `bak_we_ticket_owners` WHERE id =" . $ownerid . ";";
        $res4545 = $this->conn->query($getpasswd);
        if (!res4545) {return -1;}

        $row4545 = $res4545->fetch_assoc();
        if (!$row4545) {return -1;}
        if ($row4545[secret] == $passwd) {
            $cookie_name = 'tianjinexpatsticket';
            $cookie_value = $ownerid;
            setcookie($cookie_name, $cookie_value, time() + (86400 * 30), '/');
//setcookie($cookie_name, $cookie_value, time() + (5), '/');
            return 1;
        }

        return -1;
    }

}
