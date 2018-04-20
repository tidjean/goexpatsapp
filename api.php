<?php
/**
 * Api file
 *
 */
// error_reporting(0);

define( '_JEXEC', 1 );
define('JPATH_BASE', '.');
define( 'DS', DIRECTORY_SEPARATOR );

require_once ('includes/defines.php' );
require_once ( 'includes/framework.php' );
require_once ('administrator/includes/defines.php' );
require_once ( 'administrator/includes/framework.php' );
include 'api/include.inc.php';
$app = JFactory::getApplication('administrator');
$app->initialise();

header("content-type:text/html; charset=utf8");

//start dispatcher
$object = ucfirst($_GET['object']);
$action = $_GET['action'];
$rest_json = file_get_contents("php://input"); //Text Formatation
$_POST = json_decode($rest_json, true);
        
$obj = new $object();
$obj->$action();
$obj->close();
