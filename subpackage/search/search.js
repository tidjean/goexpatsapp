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
        app.loading()
        listingService.search(that.data.query, results => {
            that.setData({
                results
            })
            app.loading(false)
        })
    },
    searchE: function (event) {
        this.setData({
            query: event.detail.value
        })
        this.searchF()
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
        app.onLoad()

        this.setData({
            query: options.q
        })
        this.searchF()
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
        var api = wx.getStorageSync('api')
        var that = this
        var path = '/subpackage/search/search?q=' + that.data.query + '&api=' + api.api
        var title = "Search : " + that.data.query
        var imageUrl = ''

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
             if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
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