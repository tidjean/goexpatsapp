var app = getApp()
var classifiedService = require('../../services/classifiedService.js')
var listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {

    },
    copyClipboard(e) {
        console.log(e)
        wx.setClipboardData({
            data: e.currentTarget.dataset.infos,
        })
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    valideCharity(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                app.loading(true)
                app.callApi({
                    url: 'object=listing&action=getModeration',
                    success: function (res) {
                        that.setData({
                            entries: res.data.obj
                        })
                        app.loading(false)
                    }
                })
            }
        })
    },
    cancelCharity(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        classifiedService.cancelCharity(id, res => {
            if (res.success) {
                app.loading(true)
                app.callApi({
                    url: 'object=listing&action=getModeration',
                    success: function (res) {
                        that.setData({
                            entries: res.data.obj
                        })
                        app.loading(false)
                    }
                })
            }
        })
    },
    cancelClaim(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 0, res => {
            listingService.getModeration(m => {
                console.log('mmmmm', m)
                that.setData({
                    entries: m
                })
            })
        })

    },
    confirmClaim(e) {
        var that = this

        var id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 1, res => {
            listingService.getModeration(m => {
                that.setData({
                    entries: m
                })
            })
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        app.loading(true)
        app.callApi({
            url: 'object=listing&action=getModeration',
            success: function (res) {
                that.setData({
                    entries: res.data.obj
                })
                app.loading(false)
            }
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