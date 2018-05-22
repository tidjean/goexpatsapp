<?php
class Content extends DefaultClass
{

    public function lifestyle()
    {
        $this->getAll(57);
    }

    public function howto()
    {
        $this->getAll(65);
    }

    public function community()
    {
        $this->getAll(72);
    }

    public function business()
    {
        $this->getAll(56);
    }

    private function getAll($cid)
    {
        if (!isset($_GET['page'])) {
            $_GET['page'] = 0;
        }
        $page = $_GET['page'] * 20;
        $sql = "SELECT * FROM `bak_content`
        WHERE `catid` = $cid
        ORDER BY `bak_content`.`modified` DESC LIMIT " . $page . ",20";
        $ret = array();
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['img'] = $this->getImage($row);
            $ret[] = $tmp;
        }
        echo json_encode(array('success' => true, 'obj' => $this->utf8ize($ret)), JSON_UNESCAPED_UNICODE);
    }

    public function get()
    {
        $sql = "SELECT * FROM `bak_content` WHERE `id` = " . $_GET['id'];
        $result = $conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            hitpp($conn, $_GET['id'], $row['hits'], $row['fakehits']);
            echo json_encode(array('success' => true, 'obj' => utf8ize($row)), JSON_UNESCAPED_UNICODE);
        }
    }

    public function getArticle()
    {
        $sql = "SELECT * FROM `bak_content` WHERE `id` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        // output data of each row
        while ($row = $result->fetch_assoc()) {
            $this->hitpp($conn, $_GET['id'], $row['hits'], $row['fakehits']);
            echo json_encode(array('success' => true, 'obj' => $this->utf8ize($row)), JSON_UNESCAPED_UNICODE);
        }
    }

    public function getDescription()
    {
        $id = $_GET['id'];
        // $page = file_get_html('https://www.tianjinexpats.com/article/?id=' . $id);
        
        // var_dump($page);die($id);
        // $page = preg_replace('<<link href="/templates/rt_cerulean/css-compiled/master-bc356b2d257df99b5110c5facdec2857.css" rel="stylesheet" type="text/css" />>', '', $page);
        // preg_match('#<div class="jrListingFulltext.*?<div class="socialBookmarksVertical">#si', $page, $matches, PREG_OFFSET_CAPTURE);
        // preg_match('#<head.*?</head>#si', $page, $head, PREG_OFFSET_CAPTURE);
        

        // $html = ($head{0}) {0} .$csschange. ($matches{0}) {0};
        
        $sql = "SELECT * FROM  bak_content as c WHERE c.`id` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        $ret = array();
        $html = '<section style="border: 10px solid #f2f2f2; background-color: #ffffff;">';
        while ($row = $result->fetch_assoc()) {
            $html .= $row['introtext'];
        }
        $htnml .= '</section>';

        echo $html;
    }

    public function getTitle()
    {
        $sql = "SELECT title FROM bak_content WHERE id = " . $_GET['id'];
        $title = "";
        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $title = $row['title'];
        }
        echo json_encode(array('success' => true, 'title' => $title), JSON_UNESCAPED_UNICODE);
    }
}
