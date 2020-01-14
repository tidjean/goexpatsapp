    var app = getApp();

    function login(fnExec) {
        var that = this
        app.globalData.askUser = true
        var session = '';
        console.log(app.globalData.session)
        if (app.globalData.session == '') {
            app.globalData.session = makeSession();
        }
        session = app.globalData.session

        wx.login({
            success: function(resL) {
                var code = resL.code;
                wx.getLocation({
                    altitude: true,
                    complete: function(resLocation) {
                        wx.getUserInfo({
                            success: function(usr) {
                                var data = {
                                    code: code,
                                    location: resLocation,
                                    alias: usr.userInfo.nickName,
                                    img: usr.userInfo.avatarUrl,
                                    is_admin: false
                                };
                                //get info from api
                                wx.request({
                                    url: app.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=user&action=get&session=' + session,
                                    method: 'POST',
                                    data: data,
                                    success: function(res2) {
                                        var tmp = [];
                                        if (res2.data.success === true) {
                                            tmp = Object.assign(res2.data.obj, usr.userInfo);

                                            tmp.location = resLocation,
                                                tmp.account = 'registered';

                                        } else {
                                            tmp = usr.userInfo;
                                            tmp.code = res2.data.code;
                                            tmp.uid = 1;
                                            tmp.location = resLocation,
                                            tmp.wechatId = res2.data.code;
                                            tmp.account = 'noregistered';
                                            tmp.is_admin = false;
                                        }

                                        tmp.session = session;
                                        app.user = tmp;
                                        app.globalData.askUser = false
                                        fnExec(app.user);
                                    },
                                    fail: function() {
                                        app.user = {
                                            account: 'noregistered',
                                            uid: 1,
                                            wechatId: res2.data.code,
                                            session: session,
                                            location: resLocation,
                                            nickName: usr.userInfo.nickName,
                                            is_admin: false
                                        };
                                        app.globalData.askUser = false
                                        fnExec(app.user);
                                    }
                                })
                            },
                            fail: function() {
                                app.user = {
                                    nickName: 'nouser',
                                    wechatId: 'undefined',
                                    account: 'noPermission',
                                    session: session,
                                    uid: 1,
                                    location: resLocation,
                                    is_admin: false
                                };
                                app.globalData.askUser = false
                                fnExec(app.user);
                            }
                        });
                    },
                })
            },
            fail: function() {
                app.user = {
                    wechatId: 'undefined',
                    nickName: 'nouser',
                    account: 'noPermission',
                    session: session,
                    uid: 1,
                    is_admin: false
                };
                app.globalData.askUser = false
                fnExec(app.user);
            }
        })
    }

    function makeSession(length = 16) {
        var text = "";
        var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

        for (var i = 0; i < length; i++)
            text += possible.charAt(Math.floor(Math.random() * possible.length));

        return text;
    }

    function getUser(fnExec = function() {}) {

        var app = getApp();
        var user = app.user;

        if (user == null) {
            if (app.globalData.askUser) {
                setTimeout(function() {
                    getUser(fnExec)
                }, 200)
            } else {
                login(fnExec);
            }
            return user;
        } else {
            // if (user.account == 'register') {
            //     getHongbao(user.uid, user.wechatId);
            // }
            fnExec(app.user);
            // tracking();
            return user;
        }
    }

    function tracking() {

        var url2 = url.split('=');
        url2 = url2.slice(1);
        var dataCounter = {
            userId: userData.uid,
            url: url,
            params: url2,
            session: userData.session,
            time: new Date().toISOString().slice(0, 19).replace('T', ' '),
            location: userData.location
        }
        // app.callApi({
        //     url: 'object=content&action=counter',
        //     data: dataCounter,
        //     method: 'POST',
        //     dataType: 'json',
        // })
    }

    function getHongbao(uid, openId) {
        // app.callApi({
        //     url: 'object=user&action=hongbao&id=' + uid + '&openId=' + openId,
        //     success: function(res) {},
        // })
    }

    module.exports.getUser = getUser;
    module.exports.login = login;
    module.exports.tracking = tracking;