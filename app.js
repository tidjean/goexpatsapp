//app.js
App({
    onLaunch: function() {
        wx.loadFontFace({
            family: 'Varela Round',
            source: 'url("https://tianjin.goexpats.com/components/com_goexpatsapi/ticketfont.ttf")',
            complete:function(r){console.log('rrr', r)}
        })
    },
    getUserInfo: function(cb) {
        var that = this
        if (this.globalData.userInfo) {
            typeof cb == "function" && cb(this.globalData.userInfo)
        } else {
            //调用登录接口
            wx.getUserInfo({
                withCredentials: false,
                success: function(res) {
                    that.globalData.userInfo = res.userInfo
                    typeof cb == "function" && cb(that.globalData.userInfo)
                }
            })
        }
    },

    //call api
    callApi(data) {
        var app = getApp()
        var user = require('/services/user.js')
        // if (data.url.includes('object=user')) {
        //     data.url = app.globalData.urlApi + 'index.php?option=com_goexpatsapi&' + data.url
        //     wx.request(data)
        // } else {
        user.getUser(function(userData) {
            data.url = app.globalData.urlApi + 'index.php?option=com_goexpatsapi&' + data.url + '&code=' + userData.wechatId + '&session=' + app.globalData.session
            wx.request(data)
        })
        // }
    },

    loading(l = true) {
        if (l) {
            wx.showLoading({
                title: 'Loading',
                mask: true,
            });
            wx.showNavigationBarLoading()
        } else {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
        }
    },

    //redirect after post
    redirect: function(red) {
        user.getUser(function(userData) {
            if (userData.is_admin) {
                wx.redirectTo({
                    url: red,
                });
            } else {
                wx.hideLoading();
                wx.hideNavigationBarLoading();

                if (typeof res.subscriptionsSetting == 'undefined' || typeof res.subscriptionsSetting.itemSettings == 'undefined' ||
                    typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] == 'undefined' ||
                    typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] == 'undefined' ||
                    res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] != 'accept' ||
                    res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] != 'accept') {
                    wx.showModal({
                        title: 'Moderation',
                        content: 'Your post will be moderate by our team before being published, do you want to be notified about it?',
                        showCancel: true,
                        cancelText: 'No',
                        confirmText: 'Yes',
                        success: function(res) {
                            if (res.confirm) {
                                wx.requestSubscribeMessage({
                                    tmplIds: [
                                        app.globalData.subscription['accept'],
                                        app.globalData.subscription['reject']
                                    ],
                                })
                            }
                            wx.redirectTo({
                                url: '/pages/index/index',
                            });
                        },
                    })
                } else {
                    wx.showModal({
                        title: 'Moderation',
                        content: 'Your post will be moderate by our team before being published',
                        confirmText: 'Ok',
                        showCancel: false,
                        success: function(res) {
                            wx.redirectTo({
                                url: '/pages/index/index',
                            });
                        },
                        fail: function(res) {},
                        complete: function(res) {},
                    })
                }

            }
            wx.removeStorageSync('dataPost')
            wx.removeStorageSync('images')
        });
    },

    globalData: {
        session: '',
        askUser: false,
        urlApi: "https://dev.goexpats.com/",
        imagePath: 'images/',
        subDomain: 'dev',
        title: "Dev",
        getNotification: false,
        subscription: {
            accept: "fyzLcNHbdGKHFh-PA6p6RtXk4doDWGb3N4rSTswUx4U",
            reject: "fyzLcNHbdGKHFh-PA6p6RtXk4doDWGb3N4rSTswUx4U",
        }
    }
});