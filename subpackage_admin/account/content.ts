// Converted from JS to TS
// TODO: Add proper TypeScript types

var userService = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {
        entries: false
    },
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this
        function getContent(id) {
            userService.getContent(id, rEntries => {
                var entries = {}
                if (options.content == 'content') {
                    entries = rEntries.entries;
                } else {
                    entries = rEntries.favorites;
                }
                that.setData({
                    entries,
                    user: rEntries.user
                })
            })
        }

        if (typeof options.id != 'undefined' && options.id > 0) {
            getContent(options.id)
        } else {
            userService.getUser((userData) => {
                getContent(userData.uid)
            })
        }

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