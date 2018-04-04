<?php
class Feed  extends DefaultClass
{
    public function get()
    {
        // get the places
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE  state = 1';
        $tags =$this->getMainTags(49);
        $sql .= " AND (";
        foreach ($tags as $k => $tag) {
            if ($k == 0) {
                $sql .= " jr_businesstype like '%" . $tag["value"] . "%'";
            } else {
                $sql .= " OR jr_businesstype like '%" . $tag["value"] . "%'";
            }
        }
        $sql .= ")";
        $sql .= 'ORDER BY c.`modified` DESC LIMIT 5';
        $result = $this->conn->query($sql);

        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $image = json_decode($row['images'])->image_fulltext;
            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = $this->image_resize($image, $dest, 50, 50, 1);
            $tmp['type'] = 'place';
            $tmp['date'] = $row['modified'];
            $tmp['color'] = 'marron';
            $places[] = $tmp;
        }

        //get the events
        $sql = 'SELECT * FROM bak_jreviews_content as jc
        LEFT JOIN bak_content as c ON jc.contentid = c.id
        LEFT JOIN bak_jreviews_listing_totals as r ON r.listing_id = c.id
        WHERE c.catid = 228 AND  state = 1 AND ( jr_eventday >= (NOW()- INTERVAL 1 DAY) OR jr_endday >= NOW())
        ORDER BY jc.jr_eventday ASC
        LIMIT 5';

        $result = $this->conn->query($sql);
        while ($row = $result->fetch_assoc()) {
            $tmp = array();
            $tmp['title'] = $row['title'];
            $tmp['id'] = $row['id'];
            $tmp['user_rating_png'] = round($row['user_rating'] * 2, 0) / 2;
            $tmp['user_rating'] = substr($row['user_rating'], 0, 3);
            $image = json_decode($row['images'])->image_fulltext;
            if ($image == false) {
                $image = '/miniapp/default.gif';
            } else {
                $image = $image;
            }
            $dest = explode('.', $image);
            $dest[count($dest) - 2] = $dest[count($dest) - 2] . '_50_50';
            $dest = implode('.', $dest);
            $tmp['img'] = $this->image_resize($image, $dest, 50, 50, 1);
            $tmp['type'] = 'event';
            $tmp['date'] = date('D, d M Y', strtotime($row['jr_eventday']));
            if ($row['jr_timestart'] != '') {
                $tmp['date'] .= ' at ' . $row['jr_timestart'];
            }
            if ($row['jr_endday'] != '0000-00-00 00:00:00') {
                $tmp['end'] = date('D, d M Y', strtotime($row['jr_endday']));
                if ($row['jr_timeend'] != '') {
                    $tmp['end'] .= ' at ' . $row['jr_timeend'];
                }
            } else {
                $tmp['end'] = '';
            }
            $tmp['color'] = 'marron';
            $events[] = $tmp;
        }

        $tmp = $places;
        $tmp = array_reverse($tmp);
        $ret = array();
        foreach ($events as $k => $e) {
            if ($k < 3) {
                $ret[] = $e;
            }
        }
        $ret = array_merge($ret, $tmp);
        foreach ($events as $k => $e) {
            if ($k >= 3) {
                $ret[] = $e;
            }
        }

        echo json_encode(array('success' => true, 'obj' => ($ret)), JSON_UNESCAPED_UNICODE);
    }
}
