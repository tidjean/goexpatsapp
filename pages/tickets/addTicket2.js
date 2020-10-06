var app = getApp()
var ticketService = require('../../services/ticketService.js')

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

    //select a place for an event
    selectListing: function (e) {
        var ticket = wx.getStorageSync('ticket')
        ticket.related_entry = e.currentTarget.dataset.id
        wx.setStorageSync('ticket', ticket)
        ticketService.create(ticket)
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
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {},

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