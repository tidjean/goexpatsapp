var app = getApp()
var classifiedService = require('../../services/classifiedService.js')
var listingService = require('../../services/listingService.js')
var mediaService = require('../../services/mediaService.js')
var userService = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {

    },
    copyClipboard(e) {
        wx.setClipboardData({
            data: e.currentTarget.dataset.infos,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    valideCharity(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                app.loading(true)
                that.getModeration()
            }
        })
    },
    cancelCharity(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        classifiedService.cancelCharity(id, res => {
            if (res.success) {
                app.loading(true)
                that.getModeration()
            }
        })
    },
    cancelClaim(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 0, res => {
            that.getModeration()
        })

    },
    confirmClaim(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 1, res => {
            that.getModeration()
        })
    },
    deletedMedia(e) {
        var that = this
        var id = e.currentTarget.dataset.mid
        mediaService.deletedMedia(id, function () {
            that.getModeration()
        })
    },
    approvedMedia(e) {
        var that = this
        var id = e.currentTarget.dataset.mid
        mediaService.approvedMedia(id, function () {
            that.getModeration()
        })
    },
    getModeration() {
        var that = this
        listingService.getModeration(m => {
            that.setData({
                entries: m
            })
        })
    },
    getModeration() {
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
    searchUser(e) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                users: results
            })
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        this.getModeration()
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