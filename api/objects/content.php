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
        $app = JFactory::getApplication('site');
        $username = $_GET['name'];
        $secret = $_GET['oid'];
        $article = $_GET['article'];
        $link = $_GET['link'];

        $dest = '/add-review/index.php?option=com_content&clean=contentreview&view=article&id=' . $article;

        $credentials['password'] = $secret;

        $match = $this->authenticateopenid($credentials);

        if ($match == -4) {

            $app->redirect($dest);
        } else if ($match == 1) {
            $user = JFactory::getUser($_GET['uid']);
            //Will authorize you as this user.
            JPluginHelper::importPlugin('user');
            $options = array();
            $options['action'] = 'core.login.site';
            $response->username = $user->username;
            $result = $app->triggerEvent('onUserLogin', array((array) $response, $options));
            $logged_user = JFactory::getUser();

            $app->redirect($dest);

        } else if ($match == -2) {
            die('Open Id do not Match');
        } else if ($match == 0) {
            die('User do not have OpenId');
        } else if ($match == -1) {
            die('Unknow User');
        }
    }

    public function post_item()
    {
        $app = JFactory::getApplication('site');
        $username = $_GET['name'];
        $secret = $_GET['oid'];
        $dest = $_GET['dest'];
        $article = $_GET['article'];
        $link = $_GET['link'];

        $credentials['password'] = $secret;

        $match = $this->authenticateopenid($credentials);

        if ($match == -4) {
            $app->redirect($dest);
        } else if ($match == 1) {
            $user = JFactory::getUser($_GET['uid']);
            //Will authorize you as this user.
            JPluginHelper::importPlugin('user');
            $options = array();
            $options['action'] = 'core.login.site';
            $response->username = $user->username;
            $result = $app->triggerEvent('onUserLogin', array((array) $response, $options));
            $logged_user = JFactory::getUser();

            $app->redirect($dest);

        } else if ($match == -2) {
            die('Open Id do not Match');
        } else if ($match == 0) {
            die('User do not have OpenId');
        } else if ($match == -1) {
            die('Unknow User');
        }
    }

    public function getDescription()
    {
        $id = $_GET['id'];
        // $page = file_get_html($this->urlApi . 'article/?id=' . $id);

        // var_dump($page);die($id);
        // $page = preg_replace('<<link href="/templates/rt_cerulean/css-compiled/master-bc356b2d257df99b5110c5facdec2857.css" rel="stylesheet" type="text/css" />>', '', $page);
        // preg_match('#<div class="jrListingFulltext.*?<div class="socialBookmarksVertical">#si', $page, $matches, PREG_OFFSET_CAPTURE);
        // preg_match('#<head.*?</head>#si', $page, $head, PREG_OFFSET_CAPTURE);
        header("content-type:text/html;charset=utf8");

        $header = '<head>
		<meta name="viewport" content="width=device-width, initial-scale=1.0">
	    <base href="' . $this->urlApi . '" />
        <link href="/index.php?format=feed&amp;type=rss" rel="alternate" type="application/rss+xml" title="RSS 2.0" />
        <link href="/index.php?format=feed&amp;type=atom" rel="alternate" type="application/atom+xml" title="Atom 1.0" />
        <link href="/plugins/system/rokbox/assets/styles/rokbox.css" rel="stylesheet" type="text/css" />
        <link href="/media/cms/css/debug.css?8dd5d88691a7d25727b53026c5aa3fa1" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css-compiled/menu-92b06d5588e77f69ea728d6174793ad7.css" rel="stylesheet" type="text/css" />
        <link href="/libraries/gantry/css/grid-responsive.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css/grid-responsive.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css-compiled/bootstrap.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css/master-gecko.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css-compiled/mediaqueries.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/css-compiled/thirdparty-k2.css" rel="stylesheet" type="text/css" />
        <link href="/templates/rt_cerulean/overrides/mod_rokgallery/templates/slideshow/slideshow.css" rel="stylesheet" type="text/css" />
        <link href="/modules/mod_rokgallery/templates/slideshow/light/style.css" rel="stylesheet" type="text/css" />
        <link href="/components/com_jreviews/jreviews/views/themes/default/theme_css/jquery_ui_theme/jquery-ui-1.9.2.custom.css?v=220" rel="stylesheet" type="text/css" />
        <link href="/components/com_jreviews/jreviews/views/themes/default/theme_css/theme.css?v=220" rel="stylesheet" type="text/css" />
        <link href="/templates/jreviews_overrides/views/themes/petercss/theme_css/custom_styles.css?v=220" rel="stylesheet" type="text/css" />
        </header>';

        $sql = "SELECT * FROM  bak_content as c WHERE c.`id` = " . $_GET['id'];
        $result = $this->conn->query($sql);
        $ret = array();
        $html = $header . '<body><div class="jrListingFulltext "  itemprop="description"><section style="border: 10px solid #f2f2f2; background-color: #ffffff;">';
        while ($row = $result->fetch_assoc()) {
            $html .= $row['introtext'];
        }
        $htnml .= '</section></div></body>';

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

    public function edit()
    {
        $app = JFactory::getApplication('site');

        $username = $_GET['name'];
        $secret = $_GET['oid'];
        $dest = $_GET['dest'];
        $to_edit = $_GET['to_edit'];

        $dest = '/jreviews/listings/edit?id=' . $to_edit . '&clean=edit-del ';

        $credentials['password'] = $secret;

        $match = $this->authenticateopenid($credentials);

        if ($match == -4) {

            $app->redirect($dest);
        } else if ($match == 1) {
            $user = JFactory::getUser($_GET['uid']);
            //Will authorize you as this user.
            JPluginHelper::importPlugin('user');
            $options = array();
            $options['action'] = 'core.login.site';
            $response->username = $user->username;
            $result = $app->triggerEvent('onUserLogin', array((array) $response, $options));
            $logged_user = JFactory::getUser();

            $app->redirect($dest);

        } else if ($match == -2) {
            die('Open Id do not Match');
        } else if ($match == 0) {
            die('User do not have OpenId');
        } else if ($match == -1) {
            die('Unknow User');
        }
    }

    private function removeSql($id)
    {
        $sql = "UPDATE `bak_content` SET `access` = '0', title=CONCAT('[[DEL APP]]',title) WHERE `bak_content`.`id` = " . $id;
        $this->conn->query($sql);
    }

    public function remove()
    {
        $app = JFactory::getApplication('site');

        $username = $_GET['name'];
        $secret = $_GET['oid'];
        $id = $_GET['id'];
        // $credentials['password'] = $secret;
        $this->removeSql($id);
        echo json_encode(array('success' => true), JSON_UNESCAPED_UNICODE);

        // $match = $this->authenticateopenid($credentials);

        // if ($match == -4) {
        //     $this->removeSql($id);
        // } else if ($match == 1) {
        //     $user = JFactory::getUser($_GET['uid']);
        //     //Will authorize you as this user.
        //     JPluginHelper::importPlugin('user');
        //     $options = array();
        //     $options['action'] = 'core.login.site';
        //     $response->username = $user->username;
        //     $result = $app->triggerEvent('onUserLogin', array((array) $response, $options));
        //     $logged_user = JFactory::getUser();

        //     $this->removeSql($id);
        // } else if ($match == -2) {
        //     die('Open Id do not Match');
        // } else if ($match == 0) {
        //     die('User do not have OpenId');
        // } else if ($match == -1) {
        //     die('Unknow User');
        // }

    }

    public function report()
    {
        $body = $_POST['report'] . ' -- ' . $_POST['userId'] . ' -- ' . $_POST['user'] . ' -- ' . $_POST['page']['route'] . ' -- ' . json_encode($_POST['page']['params']);
        $config = JFactory::getConfig();
        $to = $config->get('mailfrom');
        $sender = array(
            $config->get('mailfrom'),
            $config->get('fromname'),
        );

        # Invoke JMail Class
        $mailer = JFactory::getMailer();

        # Set sender array so that my name will show up neatly in your inbox
        $mailer->setSender($sender);
        // $mailer->From = $config->get('mailfrom');
        // $mailer->FromName = $config->get('fromname');

        # Add a recipient -- this can be a single address (string) or an array of addresses
        $mailer->addRecipient($to);

        $mailer->setSubject("Report");
        $mailer->setBody($body);

        $mailer->Timeout = 20;
        $mailer->SMTPDebug = true;

        # If you would like to send as HTML, include this line; otherwise, leave it out
        $mailer->isHTML();

        # Send once you have set all of your options
        $test = $mailer->send();

        if ($test) {
            echo json_encode(array('success' => true), JSON_UNESCAPED_UNICODE);
        }
    }

    public function search()
    {
        $entries = array();
        $entries['classifieds'] = array();
        $entries['places'] = array();
        $entries['articles'] = array();
        $entries['events'] = array();
        $entries['others'] = array();

        $sql = "SELECT * FROM `bak_jreviews_content` AS jc
                    LEFT JOIN `bak_content` as c ON jc.contentid = c.id
                    LEFT JOIN `bak_jreviews_listing_totals` as r ON r.listing_id = c.id
                    WHERE title LIKE '%" . $_GET['q'] . "%' AND state = 1 AND access = 1
                    ORDER BY `hits` DESC";
        $result2 = $this->conn->query($sql);
        while ($row2 = $result2->fetch_assoc()) {

            //Classified
            if ($row2['jr_typeclas'] != '') {
                $classified = new Classified();
                $tmp = $classified->parseAll($row2);
                $entries['classifieds'][] = $tmp;
            }
            //places
            elseif ($row2['jr_businesstype'] != '') {
                $place = new Place();
                $tmp = $place->parseAll($row2);
                $entries['places'][] = $tmp;
            }
            //event
            elseif ($row2['catid'] == 228) {
                $event = new Event();
                $tmp = $event->parseAll($row2);
                $entries['events'][] = $tmp;
            }
            // article
            elseif ($row2['catid'] == 56 || $row2['catid'] == 57 || $row2['catid'] == 65 || $row2['catid'] == 72) {
                $tmp = array();
                $tmp['title'] = $row2['title'];
                $tmp['id'] = $row2['id'];
                $tmp['img'] = $this->getImage($row2);
                $entries['articles'][] = $tmp;
            } else {
                $tmp = array();
                $tmp['title'] = $row2['title'];
                $tmp['id'] = $row2['id'];
                $tmp['catid'] = $row2['catid'];
                $tmp['img'] = $this->getImage($row2);
                $entries['others'][] = $tmp;
                // var_dump($row2);
                // die();
            }
        }
        echo json_encode(array('success' => true, 'obj' => $entries), JSON_UNESCAPED_UNICODE);
    }

    public function counter()
    {
        $db = JFactory::getDbo();
        $data = (object) $_POST;
        $data->time = JFactory::getDate()->format('Y-m-d h:i:s');
        $result = JFactory::getDbo()->insertObject('#__counter_view', $data);
        echo json_encode(array('success' => true, 'message' => 'OK'), JSON_UNESCAPED_UNICODE);
    }
}
