var user = require('../services/user.js');
var app = getApp();

Component({
        /**
         * 组件的属性列表
         */
        properties: {},

        /**
         * 组件的初始数据
         */
        data: {
                accountImg: '../../pictures/menu/account.svg',
                isAdmin: false,
                connected: ''
        },

        /**
         * 组件的方法列表
         */
        methods: { // Inside All the methods
                addSell() {
                        var s = {}
                        s.type = 'sell'
                        wx.setStorageSync('dataPost', s)
                        wx.navigateTo({
                                url: '../addListing/addListing?type=sell'
                        })
                },
                goEbay: function(event) {
                        wx.navigateTo({
                                url: '../classifieds/sells'
                        })
                },
                goSwap() {
                        wx.navigateTo({
                                url: '../classifieds/swap'
                        })
                },
                goMyaccount: function() {
                        wx.reLaunch({
                                url: '../account/account'
                        });
                },
                report: function() {
                        wx.redirectTo({
                                url: '/pages/page/go?id=' + app.globalData.support,
                        })
                },
                moderations: function() {
                        wx.redirectTo({
                                url: '/pages/moderation/moderation',
                        })
                },
                goMessage() {
                        wx.redirectTo({
                                url: '/pages/messages/messages',
                        })
                }
        },

        ready: function() {
                var that = this;
                var url = '../../pictures/menu/account.svg';
                that.setData({
                        accountImg: url,
                })

                user.getUser(function(userData) {
                        if (userData.account == 'registered') {
                                var version = Math.floor((Math.random() * 10000) + 1);
                                var url = app.globalData.urlApi + app.globalData.imagePath + 'profile/' + userData.uid + '.png?v=' + version;
                                var connected = 'connected'
                                that.setData({
                                        isAdmin: userData.is_admin,
                                        accountImg: url,
                                        connected,
                                        nbNotic: userData.notificationNb
                                })
                        }
                        user.userGetNbNotification(function(nb) {
                                that.setData({
                                        nbNotic: parseInt(nb.notification) + parseInt(nb.message),
                                        nbMessage: parseInt(nb.message)
                                })
                        })
                });
        }
})