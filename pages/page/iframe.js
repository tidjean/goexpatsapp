var userService = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        url: ''
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        app.onLoad()

        wx.setNavigationBarTitle({
            title: app.globalData.appGoexpats[app.globalData.currentIndexApi].name + ' GoExpats',
        })

        var url = decodeURIComponent(options.url)
        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                if (user.account != 'registered') {
                    that.setData({
                        login: true
                    })
                } else {
                    userService.isMikeFriend(res => {
                        if (res == 1) {
                            this.setData({
                                url,
                                title: options.title
                            })
                        } else {
                            that.setData({
                                url: app.globalData.urlApi + '/mike-' + app.globalData.appGoexpats[app.globalData.currentIndexApi].name,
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
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.url) + "&title=" + this.data.title + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
            success: function (res) {},
            fail: function (res) {}
        }
    },
    onShareTimeline: function () {
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.url) + "&title=" + this.data.title + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
            success: function (res) {},
            fail: function (res) {}
        }
    }
})