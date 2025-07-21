// Converted from JS to TS
// TODO: Add proper TypeScript types
var user = require('../services/userService');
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
            getApp().loading(false);
            var that = this;
            var tmplIds = [];
            if (that.data.review) {
                tmplIds = [
                    getApp().globalData.subscription['accept_comment'],
                    getApp().globalData.subscription['reject_comment'],
                    getApp().globalData.subscription['message']
                ];
            }
            else if (that.data.sell) {
                tmplIds = [getApp().globalData.subscription['accept'],
                    getApp().globalData.subscription['message'],
                    getApp().globalData.subscription['charity_sold']
                ];
            }
            else {
                tmplIds = [
                    getApp().globalData.subscription['accept'],
                    getApp().globalData.subscription['comment_received'],
                    getApp().globalData.subscription['message']
                ];
            }
            wx.requestSubscribeMessage({
                tmplIds,
                complete() {
                    getApp().loading(false);
                    wx.reLaunch({
                        url: that.data.redirection,
                        fail() {
                            if (that.data.sell) {
                                wx.redirectTo({
                                    url: '/pages/classifieds/sells',
                                });
                            }
                            else {
                                wx.redirectTo({
                                    url: '../index/index',
                                });
                            }
                        }
                    });
                }
            });
        },
        onClose() {
            if (this.data.sell) {
                wx.redirectTo({
                    url: '/pages/classifieds/sells',
                });
            }
            else {
                wx.redirectTo({
                    url: '../index/index',
                });
            }
        }
    },
    ready() {
        var that = this;
        user.getUser(userData => {
            that.setData({
                user: userData
            });
        });
    }
});
