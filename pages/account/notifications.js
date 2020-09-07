var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        support:app.globalData.support
    },
    goNotificaion(e) {
        console.log(e.currentTarget.dataset)
        if (e.currentTarget.dataset.type == 'message') {
            wx.navigateTo({
              url: '/pages/messages/message?uid=' + e.currentTarget.dataset.id,
            })
        }
        wx.navigateTo({
            url: '../page/go?id=' + e.currentTarget.dataset.id,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this
        var version = Math.floor((Math.random() * 10000) + 1)
        app.loading();

        user.getUser((userData) => {
            that.setData({
                user: userData,
                version
            })
            user.getNotification((notifications) => {
                that.setData({
                    notifications
                });
            })
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})