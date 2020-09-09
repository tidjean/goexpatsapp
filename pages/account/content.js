var app = getApp()
var user = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {

    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        var version = Math.floor((Math.random() * 10000) + 1)
        app.loading();

        user.getUser((userData) => {
            that.setData({
                user: userData,
                version
            })
            app.callApi({
                url: 'object=user&action=getContent',
                success: function (res) {
                    var entries = {};
                    if (options.content == 'content') {
                        entries = res.data.obj.entries;
                    } else {
                        entries = res.data.obj.favorites;
                    }
                    that.setData({
                        entries
                    });
                    app.loading(false);
                }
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