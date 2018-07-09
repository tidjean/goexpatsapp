<?php
require 'configuration.php';
$jm = new JConfig();
$ticketid = $_GET['id'];
include "phpqrcode/phpqrcode.php";









$unik="to_del".uniqid();



$conn = new mysqli($jm->host, $jm->user, $jm->password, $jm->db);
$conn->query("SET NAMES 'utf8'");
$sql= "select * from bak_we_ticket_ticket where ticketid = ". $ticketid.";";


$result = $conn->query($sql);
if (!$result){return -1;}



$row = $result->fetch_assoc(); 
if(!$row) {return -1;}





QRcode::png('http://www.tianjinexpats.com/ticket/use_ticket.php?id='.$ticketid.'&code='.$row[wecheck] , 'tmp_qrcode/'.$unik.'qr.png' ,'H',10,1);

exec("convert tmp_qrcode/".$unik."qr.png -resize 120x120 convert tmp_qrcode/".$unik."qr.png"); 

exec("convert raw_design/".$row[tickename]." -page +590+270  tmp_qrcode/".$unik."qr.png -flatten  ".$unik."result.png");

if($row[point_toget]>0){
$goed=$row[point_reddemed];
$togo=$row[point_toget]-$row[point_reddemed];
$placetogo=$goed*63+13;
if($goed>0){
exec("convert ".$unik."result.png -page +10+10  raw_design/go".$goed.".png -flatten  ".$unik."result.png");
}
if($togo>0){
exec("convert ".$unik."result.png -page +".$placetogo."+10  raw_design/off".$togo.".png -flatten  ".$unik."result.png");
}
}

$result->free();

$clean = "find . -name '*to_del*' -mmin +20  -exec rm {} \;";
exec($clean);


return "/ticket/".$unik."result.png";

?>
