// Converted from JS to TS
// TODO: Add proper TypeScript types

var galleryService = require('../../services/galleryService')
var userService = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {},

    /**
     * Lifecycle function--Called when page load
     */
    onLoad() {
        var that = this
        userService.getUser(userData => {
            that.setData({
                user: userData
            })
        })
        galleryService.getBanners(banners => {
            that.setData({
                banners,
            })
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {
        var that = this
        galleryService.getBanners(banners => {
            that.setData({
                banners,
            })
        })
    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})