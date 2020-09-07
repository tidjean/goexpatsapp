var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        display: Boolean,
        redirection: String,
        anonymous: Boolean,
        review: {
            type: Boolean,
            value: false
        },
        sell: {
            type: Boolean,
            value: false
        },
    },

    /**
     * Component initial data
     */
    data: {
        display: true,
        anonymous: false
    },

    /**
     * Component methods
     */
    methods: {
        notif: function (e) {
            app.loading(false)

            var that = this
            // if (!that.data.anonymous) {
            wx.getSetting({
                withSubscriptions: true,
                success(res) {
                    var tmplIds = []
                    if (that.data.review) {
                        tmplIds = [
                            app.globalData.subscription['accept_comment'],
                            app.globalData.subscription['reject_comment'],
                            app.globalData.subscription['message']
                        ]
                    } else {
                        tmplIds = [
                            app.globalData.subscription['accept'],
                            app.globalData.subscription['reject'],
                            app.globalData.subscription['message']
                        ]
                    }
                    if (that.data.sell) {
                        tmplIds= [app.globalData.subscription['charity_sold']]
                    }
                    wx.requestSubscribeMessage({
                        tmplIds,
                        complete: function () {
                            app.loading(false)
                            wx.reLaunch({
                                url: that.data.redirection,
                                fail: function () {
                                    if (that.data.sell) {
                                        wx.redirectTo({
                                            url: '../classifieds/sells',
                                        })
                                    } else {
                                        wx.redirectTo({
                                            url: '../index/index',
                                        })
                                    }
                                },
                                complete: function (res) {
                                    console.log(res)
                                }
                            })
                        }
                    })
                }
            })
        },
        onClose: function () {
            if (this.data.sell) {
                wx.redirectTo({
                    url: '../classifieds/sells',
                })
            } else {
                wx.redirectTo({
                    url: '../index/index',
                })
            }
        }
    },
    ready: function () {
        var that = this
        if (that.data.anonymous) {
            wx.showModal({
                title: 'Complete',
                content: 'Thank for your comment, we will review it very soon.',
                showCancel: false,
                confirmText: 'Ok',
                success: function (res) {},
                fail: function (res) {},
                complete: function (res) {},
            })
        }
    }
})