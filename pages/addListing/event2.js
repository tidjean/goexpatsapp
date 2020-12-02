var app = getApp()
var eventService = require('../../services/eventService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        displayAction: false
    },

    //actionner of the search
    searchListing: function (event) {
        var that = this
        that.setData({
            query: event.detail.value
        })
        this.searchF()
    },

    save() {
        app.loading()
        var that = this
        var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_notification-after-post.jpg']
        var s = wx.getStorageSync('dataPost')

        if (typeof s.jr_eventlocation == 'undefined') {
            app.loading(false)
            wx.showModal({
                confirmText: 'Ok',
                content: 'Search and select a place, or create a new one.',
                showCancel: false,
                title: 'No place selected'
            })
        } else {
            if (typeof s.id != 'undefined' && s.id > 0) {
                eventService.edit((r) => {
                    if (s.jr_eventlocation == 0) {
                        wx.showModal({
                            confirmText: 'Ok',
                            content: 'Your event is updated, now you will be redirected to create the place.',
                            showCancel: false,
                            title: 'Go to create the place',
                            success: () => {
                                app.navigate2({
                                    url: '../addListing/addListing?type=place&id=' + r.obj.place_id
                                })
                            }
                        })
                    } else {
                        app.demo(urls, 'permission', function () {
                            that.setData({
                                notification: true
                            })
                        })
                    }
                })
            } else {
                eventService.add((r) => {
                    if (s.jr_eventlocation == 0) {
                        wx.showModal({
                            confirmText: 'Ok',
                            content: 'Your event is created, now you will be redirected to create the place.',
                            showCancel: false,
                            title: 'Go to create the place',
                            success: () => {
                                app.navigate2({
                                    url: '../addListing/addListing?type=place&id=' + r.obj.place_id
                                })
                            }
                        })
                    } else {
                        app.demo(urls, 'permission', function () {
                            that.setData({
                                notification: true
                            })
                        })
                    }
                })
            }
        }
    },
    //select a place for an event
    selectPlaceForEvent: function (e) {
        var s = wx.getStorageSync('dataPost')
        s.jr_eventlocation = e.currentTarget.dataset.id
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
        app.loading()
        var s = wx.getStorageSync('dataPost')
        s.jr_eventlocation = 0
        wx.setStorageSync('dataPost', s)
        this.save()
    },
    onlineEvent() {
        app.loading()
        var s = wx.getStorageSync('dataPost')
        s.jr_eventlocation = -1
        wx.setStorageSync('dataPost', s)
        this.save()
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    onClose() {
        this.setData({
            displayAction: false
        })
    },
    showAction() {
        this.setData({
            displayAction: true
        })
    },
    actionFn(e) {
        console.log('ddd', e)
        var action = e.target.dataset.action
        this.setData({
            displayAction:false
        })
        switch (action) {
            case 'search':
                this.onClose()
                break;
            case 'online':
                this.onlineEvent()
                break;
            case 'create':
                this.createPlace()
                break;
            default:
                break;
        }
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var s = wx.getStorageSync('dataPost')
        this.setData({
            s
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