var userService = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        url: '',
        originUrl:''
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        app.onLoad(options)

        wx.setNavigationBarTitle({
            title: app.globalData.appGoexpats[app.globalData.currentIndexApi].name + ' GoExpats',
        })

        var url = decodeURIComponent(options.url)
        that.setData({
            originUrl:url
        })

        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                if (user.account != 'registered') {
                    that.setData({
                        login: true
                    })
                } else {
                    userService.isMikeFriend(res => {
                        console.log('res', res)
                        if (res == 1) {
                            this.setData({
                                url,
                                title: options.title
                            })
                        } else {
                            that.setData({
                                url: app.globalData.urlApi + '/mike-' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
                                title: 'Mike'
                            })
                        }
                    })
                }
            })
        } else {
            this.setData({
                url,
                title: options.title
            })
        }
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        }
    },
    onShareTimeline: function () {
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        }
    }
})
