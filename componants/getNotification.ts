// Converted from JS to TS
// TODO: Add proper TypeScript types

var user = require('../services/userService')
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
        notif(e) {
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
                complete() {
                    app.loading(false)
                    wx.reLaunch({
                        url: that.data.redirection,
                        fail() {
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
        onClose() {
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
                user: userData
            })
        })
    }
})