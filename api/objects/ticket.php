<?php
class Ticket extends DefaultClass
{
    public function getAll()
    {

        $userid = $_GET['id'];

        $this->populate();

        $sql= "select * from bak_we_ticket_ticket as  t WHERE userid = ". $userid.";";
        $result = $this->conn->query($sql);
        if (!$result) {return -1;}

        $icoupon=0;
        $irewardka=0;
        $iticket=0;
        $iexpired=0;

        while ($row = $result->fetch_assoc()) {
            $sql2= "select * from bak_we_ticket_matrice as t
            LEFT JOIN bak_content as c ON t.related_entry = c.id
            WHERE ticketid = ". $row[matrix_id].";";
            $result2 = $this->conn->query($sql2);
            $matrix= $result2->fetch_assoc();


            if ($row[status]==0 || (strtotime($row[expiry])<strtotime(now)))
            {
                $expired[$iexpired][0]='raw_design/'.$row[tickename];
                $iexpired++;
            }

            else if ($row[point_toget]>0)
            {
                //case of cumulative cards
                $rewardka[$irewardka]['id'] = $row['ticketid'];
                $rewardka[$irewardka]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/'.$row[tickename];
                // $rewardka[$irewardka]['link'] = $this->generateQr($row['ticketid']);
                $rewardka[$irewardka]['listing'] = array();
                $rewardka[$irewardka]['listing']['id']=$matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $rewardka[$irewardka]['listing']['type'] = 'place';
                } else {
                    $rewardka[$irewardka]['listing']['type'] = 'event';
                }
                $rewardka[$irewardka]['expire']=$row[expiry];
                $rewardka[$irewardka]['points']=$row[point_reddemed]."/".$row[point_toget];
                $rewardka[$irewardka]['condition']=$matrix[conditions];
                $irewardka++;
            }

            else if ($row[status]<0)
            {
                $coupon[$icoupon]['id'] = $row['ticketid'];
                $coupon[$icoupon]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/'.$row[tickename];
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

            if ($row[status]>0)
            {
                $coupon[$icoupon]['id'] = $row['ticketid'];
                $coupon[$icoupon]['image'] = 'https://www.tianjinexpats.com/ticket/raw_design/'.$row[tickename];
                // $coupon[$icoupon]['link'] = $this->generateQr($row['ticketid']);
                $coupon[$icoupon]['listing'] = array();
                $coupon[$icoupon]['listing']['id'] = $matrix[related_entry];
                if ($matrix['catid'] == 95) {
                    $coupon[$icoupon]['listing']['type'] = 'place';
                } else {
                    $coupon[$icoupon]['listing']['type'] = 'event';
                }
                $coupon[$icoupon]['expire']=$row[expiry];
                $coupon[$icoupon]['condition']=$matrix[conditions];
                $coupon[$icoupon]['status']=$row[status];
                $icoupon++;
            }
        }

        $result->free();

        $resu['fidelity'] = $rewardka;
        $resu['tickets'] = $coupon;
        $resu['expired'] = $expired; 

        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($resu)), JSON_UNESCAPED_UNICODE);
    }

    public function generateQr() {
        $ticketid =  $_GET['id'];
        //$unik="to_del".uniqid();

        $sql= "select * from bak_we_ticket_ticket where ticketid = ". $ticketid.";";
        $result = $this->conn->query($sql);
        
        if (!$result) {return -1;}
        
        $row = $result->fetch_assoc(); 
        if(!$row) {return -1;}

        $unik="to_del".$row[wecheck];

        if(($row[filename])==($row[wecheck]))
        {
            $url = "https://www.tianjinexpats.com/ticket/tmp_qrcode/".$unik."result.png";
            echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        } else {

            QRcode::png('https://www.tianjinexpats.com/ticket/use_ticket.php?id='.$ticketid.'&code='.$row[wecheck] ,'ticket/tmp_qrcode/'.$unik.'qr.png' ,'L',3,1);

            //exec("convert ticket/tmp_qrcode/".$unik."qr.png -resize 120x120 convert ticket/tmp_qrcode/".$unik."qr.png"); 

            exec("convert ticket/raw_design/".$row[tickename]." -page +590+270 ticket/tmp_qrcode/".$unik."qr.png -flatten 
ticket/tmp_qrcode/".$unik."result.png");

            if($row[point_toget]>0){
                $goed=$row[point_reddemed];
                $togo=$row[point_toget]-$row[point_reddemed];
                $placetogo=$goed*63+13;
                if($goed>0){
                    exec("convert ticket/tmp_qrcode/".$unik."result.png -page +10+10 ticket/raw_design/go".$goed.".png -flatten 
ticket/tmp_qrcode/".$unik."result.png");
                }
                if($togo>0){
                    exec("convert ticket/tmp_qrcode/".$unik."result.png -page +".$placetogo."+10 ticket/raw_design/off".$togo.".png -flatten 
ticket/tmp_qrcode/".$unik."result.png");
                }
            }

        $result->free();
        $updatedb="UPDATE bak_we_ticket_ticket SET filename=wecheck WHERE ticketid=".$ticketid.";";
        $this->conn->query($updatedb);

        $clean = "find . -name '*to_del*' -mtime +30  -exec rm {} \;";
        exec($clean);

        $url = "https://www.tianjinexpats.com/ticket/tmp_qrcode/".$unik."result.png";
        echo json_encode(array('success' => true, 'url' => $url), JSON_UNESCAPED_UNICODE);
        }
    }

    public function populate() {
        $userid = $_GET['id'];

        $this->conn->query("SET NAMES 'utf8'");
        
        $update= "INSERT INTO `bak_we_ticket_users`(`id`, `type`) 
        select `item_id`,1 from bak_fields_values 
        where `item_id` 
        NOT IN (SELECT ID FROM bak_we_ticket_users WHERE 1);";
        
        $this->conn->query($update);
        
        $sql= "select * from bak_we_ticket_users where type=1 AND id = ". $userid.";";

        $result = $this->conn->query($sql);
        
        if(!$result) {return -1;}
        
        
        $row = $result->fetch_assoc(); 
        
        if (!$row) {return -1;}
        
         $sql = "insert into bak_we_ticket_ticket (`wecheck`, tickename, `userid`,`matrix_id`,`expiry` ,`status`, point_toget, point_reddemed) 
        SELECT  LEFT(UUID(),32),MATRICE.design,".$userid.",MATRICE.ticketid,
        CASE WHEN MATRICE.day_before_expiration >=0 THEN CURRENT_DATE+INTERVAL MATRICE.day_before_expiration DAY 
        ELSE MATRICE.fixed_date_expiration END , 
        MATRICE.ticket_qttperuser,MATRICE.point_toget,0 FROM bak_we_ticket_matrice MATRICE 
        WHERE MATRICE.ticketid NOT IN(SELECT ticket.matrix_id FROM bak_we_ticket_ticket ticket WHERE ticket.userid=".$userid.") 
        AND MATRICE.ticket_qttperuser !=0";
        
         $this->conn->query($sql);

        $result->free();
    }

    public function get()
    {
        $ret = array();
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }
}
