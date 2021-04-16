var app = getApp()
var ticketService = require('../../services/ticketService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            search: "COMMON_SEARCH"
        }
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
        app.loading()
        var ticket = wx.getStorageSync('ticket')
        ticket.related_entry = e.currentTarget.dataset.id
        wx.setStorageSync('ticket', ticket)
        ticketService.create(ticket)
    },


    //search function for the review
    searchF: function () {
        var that = this

        app.loading()

        app.callApi({
            url: 'object=content&action=search&q=' + that.data.query,

            success: function (res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function (res) {
                app.loading(false)
            },
        })
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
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

    }
})