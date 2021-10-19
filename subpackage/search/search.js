var app = getApp()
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
        app.onLoad(options)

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
    shareFn() {
        var that = this
        var path = '/subpackage/search/search?q=' + that.data.query + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        var title = "Search : " + that.data.query
        var imageUrl = ''

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            title = that.data.shareCard.title
            imageUrl = that.data.shareCard.image
        }
        //reset the sharing card
        that.setData({
            shareCard: null
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    onShareAppMessage: function () {
        return this.shareFn()
    },
    onShareTimeline: function () {
        return this.shareFn()
    }
})