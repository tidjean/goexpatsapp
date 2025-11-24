// Converted from JS to TS
// TODO: Add proper TypeScript types
const userService = require('../../services/userService')
const listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        graph: null
    },

    onLoad(options) {
        const that = this
        let id = options.id
        listingService.getStats(id, res => {
            that.setData({
                graph: res.graph,
                total_views: res.total_views,
                created: res.created,
                uniq_users: res.uniq_users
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