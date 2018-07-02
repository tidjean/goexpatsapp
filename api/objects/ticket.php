<?php
class Ticket extends DefaultClass
{
    public function getAll()
    {
        $ret = array();
        echo json_encode(
            array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function get()
    {
        $ret = array();
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }
}
