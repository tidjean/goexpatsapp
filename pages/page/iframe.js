var userService = require('../../services/user.js')
var languageService = require('../../services/languageService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        url: '',
        originUrl: ''
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        var api = wx.getStorageSync('api')

        app.onLoad()

        wx.setNavigationBarTitle({
            title: api.name + ' GoExpats',
        })

        var url = decodeURIComponent(options.url)
        that.setData({
            originUrl: url
        })

        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                if (user.account != 'registered') {
                    that.setData({
                        login: true
                    })
                } else {
                    userService.isMikeFriend(res => {
                        if (res === true) {
                            this.setData({
                                url,
                                title: languageService.l
                            })
                        } else {
                            that.setData({
                                url: app.globalData.urlApi + '/mike-' + api.api,
                                title: 'Mike'
                            })
                        }

                    })
                }
            })
        } else {
            languageService._t('GROUP_WEBVIEW_TITLE', res => {
                this.setData({
                    url,
                    title: options.title
                })
                wx.setNavigationBarTitle({
                    title: options.title
                })
            })
        }
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        var api = wx.getStorageSync('api')
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    },
    onShareTimeline: function () {
        var api = wx.getStorageSync('api')
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    }
})