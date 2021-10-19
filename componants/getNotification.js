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

            var tmplIds = []
            if (that.data.review) {
                tmplIds = [
                    app.globalData.subscription['accept_comment'],
                    app.globalData.subscription['reject_comment'],
                    app.globalData.subscription['message']
                ]
            } else if (that.data.sell) {
                tmplIds = [app.globalData.subscription['accept'],
                    app.globalData.subscription['message'],
                    app.globalData.subscription['charity_sold']
                ]
            } else {
                tmplIds = [
                    app.globalData.subscription['accept'],
                    app.globalData.subscription['comment_received'],
                    app.globalData.subscription['message']
                ]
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
                                    url: '/pages/classifieds/sells',
                                })
                            } else {
                                wx.redirectTo({
                                    url: '../index/index',
                                })
                            }
                        }
                    })
                }
            })
        },
        onClose: function () {
            if (this.data.sell) {
                wx.redirectTo({
                    url: '/pages/classifieds/sells',
                })
            } else {
                wx.redirectTo({
                    url: '../index/index',
                })
            }
        }
    },
    ready() {
        var that = this
        user.getUser(userData => {
            that.setData({
                user:userData
            })
        })
    }
})