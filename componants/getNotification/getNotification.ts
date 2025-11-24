// Converted from JS to TS
// TODO: Add proper TypeScript types
const user = require('../../services/userService')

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
        // display et anonymous sont maintenant gérés par les properties
        showNotification: true,
        isAnonymousUser: false
    },

    /**
     * Component methods
     */
    methods: {
        notif(e) {
            getApp<IAppOption>().loading(false)

            const that = this

            let tmplIds = []
            if (that.data.review) {
                tmplIds = [
                    getApp<IAppOption>().globalData.subscription['accept_comment'],
                    getApp<IAppOption>().globalData.subscription['reject_comment'],
                    getApp<IAppOption>().globalData.subscription['message']
                ]
            } else if (that.data.sell) {
                tmplIds = [getApp<IAppOption>().globalData.subscription['accept'],
                getApp<IAppOption>().globalData.subscription['message'],
                getApp<IAppOption>().globalData.subscription['charity_sold']
                ]
            } else {
                tmplIds = [
                    getApp<IAppOption>().globalData.subscription['accept'],
                    getApp<IAppOption>().globalData.subscription['comment_received'],
                    getApp<IAppOption>().globalData.subscription['message']
                ]
            }

            wx.requestSubscribeMessage({
                tmplIds,
                complete() {
                    getApp<IAppOption>().loading(false)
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
        const that = this
        user.getUser(userData => {
            that.setData({
                user: userData
            })
        })
    }
})