// Converted from JS to TS
// TODO: Add proper TypeScript types

var user = require('../../services/userService')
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
    onLoad(options) {
        user.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)

                app.showModal({
                    title: "TICKET_ADDUSER_NO_ACCOUNT",
                    content: "TICKET_CREATE_ACCOUNT",
                    confirmText: "TICKET_OK",
                    showCancel: false,
                    success(res) {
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
                    success(res) {
                        if (res.data.success) {
                            app.showModal({
                                title: "TICKET_SUCCESS",
                                content: res.data.message,
                                showCancel: false,
                                confirmText: 'MODAL_OK',
                                success() {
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
                                success() {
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
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})