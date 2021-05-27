var app = getApp()
var eventService = require('../../services/eventService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        searchShow: false,
        items: {
        },
        ln: {
            searchLocation: "ADDLISTING_SEARCH_LOCATION",
            back: "COMMON_BACK"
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

    save() {
        app.loading()
        var that = this
        var s = wx.getStorageSync('dataPost')

        if (typeof s.jr_eventlocation == 'undefined') {
            app.loading(false)
            app.showModal({
                confirmText: "MODAL_OK",
                content: 'MODAL_SEARCH_AND_SELECT_PLACE',
                showCancel: false,
                title: 'MODAL_NO_PLACE_SELECTED'
            })
        } else {
            if (typeof s.id != 'undefined' && s.id > 0) {
                eventService.edit((r) => {
                    if (s.jr_eventlocation == 0) {
                        app.showModal({
                            confirmText: "MODAL_OK",
                            content: "EVENT_EVENT_UPDATED",
                            showCancel: false,
                            title: "EVENT_MODAL_GO_PLACE",
                            success: () => {
                                app.navigate2({
                                    url: '../addListing/addListing?type=place&id=' + r.obj.place_id
                                })
                            }
                        })
                    } else {
                        app.navigate2({
                            url: '/pages/addListing/marketing?type=event&id=' + s.id
                        })
                    }
                })
            } else {
                eventService.add((r) => {
                    if (s.jr_eventlocation == 0) {
                        app.showModal({
                            confirmText: "MODAL_OK",
                            content: 'EVENT_EVENT_CREATED',
                            showCancel: false,
                            title: "EVENT_MODAL_GO_PLACE",
                            success: () => {
                                app.navigate2({
                                    url: '../addListing/addListing?type=place&id=' + r.obj.place_id
                                })
                            }
                        })
                    } else {
                        app.navigate2({
                            url: '/pages/addListing/marketing?type=event&id=' + r.obj.id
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
        s.placeName = this.data.query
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
    actionFn(e) {
        var action = e.target.dataset.action
        switch (action) {
            case 'search':
                this.setData({
                    searchShow: true
                })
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