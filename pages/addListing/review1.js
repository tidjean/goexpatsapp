var app = getApp()
var user = require('../../services/user.js')
var reviewService = require('../../services/reviewService.js')


Page({

    /**
     * Page initial data
     */
    data: {

    },
    //actionner of the search
    searchListing: function (event) {
        var that = this
        that.setData({
            query: event.detail.value
        })
        this.searchF()
    },

    //search function for the review
    searchF: function () {
        var that = this

        wx.showLoading({
            title: 'Loading ....',
            mask: true
        })
        wx.showNavigationBarLoading()

        app.callApi({
            url: 'object=content&action=search&q=' + that.data.query,

            success: function (res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function (res) {
                wx.hideLoading()
                wx.hideNavigationBarLoading()
            },
        })
    },

    //arcodeon function to collapse/uncollapse
    arc: function (event) {
        var that = this
        if (that.data.activeClass == event.currentTarget.dataset.arc) {
            that.setData({
                activeClass: '',
            })
        } else {
            that.setData({
                activeClass: event.currentTarget.dataset.arc,
            })
        }
    },
    //select a listing of a review
    selectReview: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        s.listing_id = e.currentTarget.dataset.id
        s.review = 1;
        s.type = 'review';
        wx.setStorageSync('dataPost', s)
       
        app.navigate2({
            url: 'review2',
        })
    },
    //select a listing for the comment
    selectComment: function (e) {
        var s = wx.getStorageSync('dataPost')
        s.listing_id = e.currentTarget.dataset.id
        s.review = 0;
        s.type = 'review';
        wx.setStorageSync('dataPost', s)

        var s = wx.getStorageSync('dataPost')
        reviewService.postReview(s)
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {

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