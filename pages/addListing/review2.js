var user = require('../../services/user.js')
var reviewService = require('../../services/reviewService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        items: {
            environment: 0,
            service: 0,
            quality: 0,
            price: 0,
            expatready: 0
        },
        ln: {
            back: "COMMON_BACK",
            environmement: "ADDLISTING_RATING_ENVIRONMENT",
            quality: "ADDLISTING_RATING_QUALITY",
            price: "ADDLISTING_RATING_PRICE",
            service: "ADDLISTING_RATING_SERVICE",
            expatready: "ADDLISTING_RATING_EXPATREADY"
        }
    },

    //when click on rater start
    bindchangeStars(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s.rating[e.currentTarget.id] = e.detail.value;
        wx.setStorageSync('dataPost', s)
        that.data.items[e.currentTarget.id] = e.detail.value;
        that.setData({
            items: that.data.items
        })
    },
    submit() {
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

        var s = wx.getStorageSync('dataPost')
        if (typeof s.rating == 'undefined') {
            s.rating = that.data.items
            wx.setStorageSync('dataPost', s)
        } else {
            var list = ['environment', 'quality', 'service', 'price', 'expatready']
            var that = this
            var s = wx.getStorageSync('dataPost')

            for (var i = 0; i < list.length; i++) {
                if (typeof s.rating[list[i]] != 'undefined') {
                    that.data.items[list[i]] = s.rating[list[i]];
                }
            }
            that.setData({
                items: that.data.items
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