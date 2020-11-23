var placeService = require('../../services/placeService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        s: {}
    },

    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validPlace3: function () {
        app.loading()
        var that = this
        var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_notification-after-post.jpg']
        if (typeof this.data.s.id != 'undefined' && this.data.s.id > 0) {
            placeService.edit(() => {
                app.demo(urls, 'permission', function () {
                    that.setData({
                        notification: true
                    })
                })
            })
        } else {
            placeService.add(() => {
                app.demo(urls, 'permission', function () {
                    that.setData({
                        notification: true
                    })
                })
            })
        }
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this
        var s = wx.getStorageSync('dataPost')
        that.setData({
            s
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