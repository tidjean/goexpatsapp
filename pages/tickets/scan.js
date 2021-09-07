var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {

    },
    scan() {
        console.log('scanned')
        wx.scanCode({
            onlyFromCamera: true,
            success: function (res) {
                if (typeof res.path == 'undefined') {
                    app.showModal({
                        title: 'TICKET_ERROR',
                        content: 'TICKET_SCAN_GOEXPAT_CODE',
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    })
                } else {
                    if (res.path.indexOf('&api=')) {
                        var pos = res.path.indexOf('&api=')
                        var api = res.path.slice(pos, 5)
                        app.changeAPI(api, res.path)
                    } else {
                        app.navigate2({
                            url: '/' + res.path
                        })
                    }
                }
            }
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        user.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)
                app.showModal({
                    title: "TICKET_NO_ACCOUNT",
                    content: "TICKET_CREATE_ACCOUNT",
                    confirmText: "TICKET_OK",
                    showCancel: false,
                    success: function (res) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '../account/account'
                            })
                        }
                    }
                })
            } else {
                app.callApi({
                    url: 'object=ticket&action=scan&id=' + options.id + '&wecheck=' + options.wecheck,
                    success: function (res) {
                        that.setData({
                            message: res.data.message
                        })
                    }
                })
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
        return {
            title: "Scan",
            path: app.getPath()
        }
    }
})