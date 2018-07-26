<?php
class Gallery extends DefaultClass
{
    public function get()
    {
        die('ads');
        $c = 1;
        $gallery = [];
        $nbLine = -1;
        if (($handle = fopen("ads.csv", "r")) !== false) {
            while (($data = fgetcsv($handle, 1000, ",")) !== false) {
                $nbLine++;
            }
        }
        $ad = rand(1, $nbLine);
        if (($handle = fopen("ads.csv", "r")) !== false) {
            while (($data = fgetcsv($handle, 1000, ",")) !== false) {
                if ($ad == $c) {
                    $data = explode(';', $data[0]);
                    $gallery['title'] = $data[0];
                    $gallery['url'] = $data[1];
                    $gallery['img'] = $data[2];
                }
                $c++;
            }
            fclose($handle);
        }
        echo json_encode(array('success' => true, 'obj' => $gallery), JSON_UNESCAPED_UNICODE);
    }
}
