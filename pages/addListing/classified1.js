var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {
        items: {}
    },

    classifiedRadioChange: function(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')
        s.typeclass = e.detail.value;
        if (s.typeclass == 'second-hand-sales') {
            s.type = 'sell'
        }
        wx.setStorageSync('dataPost', s)
        that.setData({
            skip: false,
        })
    },
    validClassified1() {
        // wx.setStorageSync('dataPost', s)
        wx.navigateTo({
            url: 'addListing',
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
    onLoad: function(options) {
        var that = this;
        app.loading()
        app.callApi({
            url: 'object=classified&action=getMainTagsAPI',
            success: function(res) {
                var s = wx.getStorageSync('dataPost')
                var skip = true

                if (typeof s.typeclass != 'undefined') {
                    skip = false
                    for (var i = 0; i < res.data.obj.length; i++) {
                        if (s.typeclass.includes(res.data.obj[i].value)) {
                            res.data.obj[i].checked = true
                        }
                    }
                }

                that.setData({
                    items: res.data.obj,
                    skip: skip
                })

                app.loading(false)
            },
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})