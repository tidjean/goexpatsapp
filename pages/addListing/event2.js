var app = getApp()
var eventService = require('../../services/eventService.js')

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

    save(){
        var that = this
        var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_notification-after-post.jpg']
        var s = wx.getStorageSync('dataPost')
        if (typeof s.id != 'undefined' && s.id > 0) {
            eventService.edit(() => {
                app.demo(urls, 'permission', function () {
                    that.setData({
                        notification: true
                    })
                })
            })
        } else {
            eventService.add(() => {
                app.demo(urls, 'permission', function () {
                    that.setData({
                        notification: true
                    })
                })
            })
        }
    },
    //select a place for an event
    selectPlaceForEvent: function (e) {
        var s = wx.getStorageSync('dataPost')
        s.place_id = e.currentTarget.dataset.id
        wx.setStorageSync('dataPost', s)
        this.save()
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
    createPlace() {
        var s = wx.getStorageSync('dataPost')
        s.place_id = 0
        wx.setStorageSync('dataPost', s)
        this.save()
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