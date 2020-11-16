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
        function getContent(id) {
            app.callApi({
                url: 'object=user&action=getContent&id=' + id,
                success: function (res) {
                    var entries = {}
                    if (options.content == 'content') {
                        entries = res.data.obj.entries;
                    } else {
                        entries = res.data.obj.favorites;
                    }
                    that.setData({
                        entries,
                        user: res.data.obj.user
                    })
                }
            })
        }

        if (typeof options.id != 'undefined' && options.id > 0) {
            getContent(options.id)
        } else {
            user.getUser((userData) => {
                console.log(userData)
                getContent(userData.uid)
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