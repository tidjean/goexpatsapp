var galleryService = require('../../services/galleryService')
var userService = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {
        banners:[]
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        userService.getUser(userData => {
            that.setData({
                user: userData
            })
        })
        galleryService.getAdminBanners(banners => {
            that.setData({
                banners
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
        var that = this
        galleryService.getAdminBanners(banners => {
            that.setData({
                banners
            })
        })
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