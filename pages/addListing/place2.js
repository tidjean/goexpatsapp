var app = getApp()
var user = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {
        itemsPlace2: {}
    },

    //checkbox of the place address status
    checkboxChangeAddressStatus: function (e) {
        var that = this

        var s = wx.getStorageSync('dataPost')
        s.addressStatus = e.detail.value
        wx.setStorageSync('dataPost', s)
        var showMap = e.detail.value.includes('physical-store')

        for (var i = 0; i < that.data.itemsPlace2.checkboxValues.length; i++) {
            if (e.detail.value.includes(that.data.itemsPlace2.checkboxValues[i].value)) {
                that.data.itemsPlace2.checkboxValues[i].checked = true;
            }
        }
        that.setData({
            showMap: showMap,
        })

    },
    inputChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    validPlace2() {
        app.navigate2({
            url: 'place3',
        })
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

        var s = wx.getStorageSync('dataPost')

        user.getUser(function (userData) {
            var lat = 0
            var long = 0
            if (typeof userData.location == 'undefined' || typeof userData.location.errMsg != 'undefined') {
                lat = app.globalData.center.lat
                long = app.globalData.center.long
            } else if (typeof s.location != 'undefined') {
                lat = s.location.latitude
                long = s.location.longitude
            } else {
                lat = userData.location.latitude
                long = userData.location.longitude
            }

            var items = {
                checkboxValues: [{
                        value: 'online-service-delivery',
                        checked: false,
                        text: 'Online services door-2-door, delivery'
                    },
                    {
                        value: 'physical-store',
                        checked: false,
                        text: 'Physical Emplacement'
                    }
                ],
                map: {
                    lat: lat,
                    long: long,
                    scale: 11,
                },
                en_add: '',
                cn_add: ''
            }

            var list = ['en_add', 'cn_add']
            for (var i = 0; i < list.length; i++) {
                if (typeof s[list[i]] != 'undefined') {
                    items[list[i]] = s[list[i]];
                }
            }

            if (typeof s.addressStatus != 'undefined') {
                if (s.addressStatus.includes('online-service-delivery')) {
                    items.checkboxValues[0].checked = true;
                }
                if (s.addressStatus.includes('physical-store')) {
                    items.checkboxValues[1].checked = true;
                    that.setData({
                        showMap: true
                    })
                }
            }

            that.setData({
                itemsPlace2: items,
                skip: false,
            })
        })
    },
    mapChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        var ctx = wx.createMapContext('map')
        if (e.type == 'end' && that.data.showMap) {
            ctx.getCenterLocation({
                success: function (loc) {
                    s.location = {
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                    }
                    wx.setStorageSync('dataPost', s)
                },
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