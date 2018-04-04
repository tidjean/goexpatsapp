<?php
include 'api/simple_html_dom.php';
// include 'api/function.php';
include 'api/DefaultClass.php';

foreach (glob("api/objects/*.php") as $filename)
{
    include $filename;
}

