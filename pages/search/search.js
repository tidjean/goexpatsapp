var listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        query: '',
        results: {},
        activeClass: '',
        ln: {
            search: "COMMON_SEARCH",
        }
    },
    searchF: function () {
        var that = this
        listingService.search(that.data.query, results => {
            that.setData({
                results
            })
        })
    },
    searchE: function (event) {
        this.setData({
            query: event.detail.value
        })
        this.searchF()
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        this.setData({
            query: options.q
        })
        this.searchF()

        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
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
        var that = this
        return {
            title: "Search : " + that.data.query,
            path: '/pages/search/search?q=' + that.data.query,
            success: function (res) { },
            fail: function (res) { }
        }
    },
    onShareTimeline: function () {
        var that = this
        return {
            title: "Search : " + that.data.query,
            path: '/pages/search/search?q=' + that.data.query,
            success: function (res) { },
            fail: function (res) { }
        }
    }
})