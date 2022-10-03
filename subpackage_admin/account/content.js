var userService = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {
        entries:false
    },
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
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