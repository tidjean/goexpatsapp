var user = require('../../services/user.js')
var app = getApp()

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
        user.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)

                app.showModal({
                    title: "TICKET_ADDUSER_NO_ACCOUNT",
                    content: "TICKET_CREATE_ACCOUNT",
                    confirmText: "TICKET_OK",
                    showCancel: false,
                    success: function (res) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '/subpackage_admin/account/account'
                            })
                        }
                    }
                })
            } else {
                app.callApi({
                    url: 'ticket/addUser/?id=' + options.id,
                    success: function (res) {
                        if (res.data.success) {
                            app.showModal({
                                title: "TICKET_SUCCESS",
                                content: res.data.message,
                                showCancel: false,
                                confirmText: 'MODAL_OK',
                                success: function () {
                                    app.navigate2({
                                        url: '/subpackage/tickets/tickets'
                                    })
                                }
                            })
                        } else {
                            app.showModal({
                                title: 'TICKET_ERROR',
                                content: res.data.message,
                                showCancel: false,
                                confirmText: "MODAL_OK",
                                success: function () {
                                    app.navigate2({
                                        url: '/subpackage/tickets/tickets'
                                    })
                                },
                            })
                        }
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

    }
})