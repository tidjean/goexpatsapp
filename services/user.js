    var app = getApp();

    function login(url) {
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
                                    img: usr.userInfo.avatarUrl
                                };
                                //get info from api
                                return wx.request({
                                    url: app.globalData.urlApi + 'api.php?object=user&action=get',
                                    method: 'POST',
                                    data: data,
                                    success: function(res2) {
                                        var tmp = [];
                                        if (res2.data.success === true) {
                                            tmp = Object.assign(res2.data.obj, usr.userInfo);

                                            tmp.location = resLocation,
                                                tmp.account = 'registered';
                                            // getHongbao(tmp.uid, tmp.wechatId);
                                            if (tmp.forceEmail && url != '/pages/account/account' && url != '/pages/account/account?reload=1') {
                                                wx.showModal({
                                                    title: 'Change your infos',
                                                    content: 'Dear user, for the safety of your account please update your account details with a valid email and choose a login.',
                                                    showCancel: false,
                                                    confirmText: 'Ok',
                                                    success: function(res) {
                                                        wx.navigateTo({
                                                            url: '/pages/account/account'
                                                        })
                                                    }
                                                })
                                            }
                                        } else {
                                            tmp = usr.userInfo;
                                            tmp.code = res2.data.code;
                                            tmp.uid = 1;
                                            tmp.location = resLocation,
                                                tmp.wechatId = 'undefined';
                                            tmp.account = 'noregistered';
                                        }

                                        tmp.session = makeSession();
                                        app.user = tmp;
                                        if (url != '') {
                                            wx.redirectTo({
                                                url: url,
                                            })
                                        }
                                        return tmp;
                                    },
                                    fail: function() {
                                        app.user = {
                                            account: 'noregistered',
                                            uid: 1,
                                            wechatId: 'undefined',
                                            session: makeSession(),
                                            location: resLocation,
                                            nickName: usr.userInfo.nickName
                                        };
                                        if (url != '') {
                                            wx.redirectTo({
                                                url: url,
                                            })
                                        }
                                    }
                                })
                            },
                            fail: function() {
                                app.user = {
                                    nickName: 'nouser',
                                    wechatId: 'undefined',
                                    account: 'noPermission',
                                    session: makeSession(),
                                    session: makeSession(),
                                    uid: 1,
                                    location: resLocation,
                                };
                                if (url != '') {
                                    wx.redirectTo({
                                        url: url,
                                    })
                                }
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
                    session: makeSession(),
                    uid: 1,
                };
                if (url != '') {
                    wx.redirectTo({
                        url: url,
                    })
                }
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

    function getUser(url, force = false) {
        // return {
        //             wechatId: 'undefined',
        //             nickName: 'nouser',
        //             account: 'noPermission',
        //             session: makeSession(),
        //             uid: 1,
        //         };
        var app = getApp();
        var user = app.user;

        if (force) {
            user = null;
        }
        if (user == null) {
            login(url);
            return user;
        } else {
            // if (user.account == 'register') {
            //     getHongbao(user.uid, user.wechatId);
            // }
            tracking(user, url)
            return user;
        }
    }

    function tracking(userData, url, params) {
        if (url == '' || typeof url === "undefined") {
            return;
        }
        if (userData == '' || typeof userData === "undefined") {
            return;
        }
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
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=counter',
            data: dataCounter,
            method: 'POST',
            dataType: 'json',
        })
    }

    function getHongbao(uid, openId) {
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=user&action=hongbao&id=' + uid + '&openId=' + openId,
            success: function(res) {
            },
        })
    }

    module.exports.getUser = getUser;
    module.exports.login = login;
    module.exports.tracking = tracking;