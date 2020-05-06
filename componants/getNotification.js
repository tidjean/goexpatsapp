var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        display: Boolean,
        redirection: String,
        anonymous: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        display: true,
        redirection: "",
        anonymous: false
    },

    /**
     * Component methods
     */
    methods: {
        notif: function(e) {
            app.loading()
            var that = this
            // if (!that.data.anonymous) {
                wx.getSetting({
                    withSubscriptions: true,
                    success(res) {
                        // if (typeof res.subscriptionsSetting == 'undefined' || typeof res.subscriptionsSetting.itemSettings == 'undefined' ||
                        //     typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] == 'undefined' ||
                        //     typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] == 'undefined' ||
                        //     res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] != 'accept' ||
                        //     res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] != 'accept') {
                        wx.requestSubscribeMessage({
                            tmplIds: [
                                app.globalData.subscription['accept'],
                                app.globalData.subscription['reject']
                            ],
                            complete: function() {
                                app.loading(false)
                                wx.reLaunch({
                                    url: that.data.redirection,
                                    fail: function() {
                                        wx.reLaunch({
                                            url: '/pages/index/index',
                                        })
                                    },
                                })
                            }
                        })
                        // } else {
                        //     app. reLaunch(that.data.redirection)
                        // }
                    }
                })
            // } else {
            //     wx.reLaunch({
            //         url: that.data.redirection,
            //     })
            // }
        },
        onClose: function() {
            wx.redirectTo({
                url: '../index/index',
            })
        }
    },
    ready: function() {
        var that = this
        if (that.data.anonymous) {
            wx.showModal({
                title: 'Complete',
                content: 'Thank for your comment, we will review it very soon.',
                showCancel: false,
                confirmText: 'Ok',
                success: function(res) {},
                fail: function(res) {},
                complete: function(res) {},
            })
        }
    }
})