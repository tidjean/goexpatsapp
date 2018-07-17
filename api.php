<?php
/**
 * Api file
 *
 */
// error_reporting(0);

define('_JEXEC', 1);
define('JPATH_BASE', '.');
define('DS', DIRECTORY_SEPARATOR);

require_once 'includes/defines.php';
require_once 'includes/framework.php';
include 'api/include.inc.php';
include "api/phpqrcode/phpqrcode.php";
require_once "api/wechat/WxPay.Api.php";
require_once "api/wechat/WxPay.JsApiPay.php";
// $app = JFactory::getApplication('site');
// $app->initialise();

header("content-type:text/html; charset=utf8");

//start dispatcher
$object = ucfirst($_GET['object']);
$action = $_GET['action'];
$rest_json = file_get_contents("php://input"); //Text Formatation
$_POST = json_decode($rest_json, true);

$obj = new $object();
$obj->$action();
$obj->close();
