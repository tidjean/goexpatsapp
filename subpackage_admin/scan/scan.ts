import * as userService from '../../services/userService.js'
import * as ticketService from '../../subpackage/ticketService.js'
let app = getApp<IAppOption>()

Page({

    /**
     * Page initial data
     */
    data: {

    },
    scan() {
        ticketService.scan()
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this

        userService.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)
                app.showModal({
                    title: "TICKET_NO_ACCOUNT",
                    content: "TICKET_CREATE_ACCOUNT",
                    confirmText: "TICKET_OK",
                    showCancel: false,
                    success(res: WechatMiniprogram.ShowModalSuccessCallbackResult) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '/subpackage_admin/account/account'
                            })
                        }
                    }
                })
            } else {
                switch (options.option) {
                    case 'scan':
                        app.callApi({
                            url: 'ticket/scan/?id=' + options.id + '&wecheck=' + options.wecheck,
                            success(res: resGoexpatsApi) {
                                that.setData({
                                    message: res.data.message,
                                    success: res.data.success
                                })
                            }
                        })
                        break;
                    case 'promoscan':
                        app.callApi({
                            url: 'promo/scan/?id=' + options.id + '&wecheck=' + options.wecheck,
                            success(res: resGoexpatsApi) {
                                that.setData({
                                    message: res.data.message,
                                    success: res.data.success
                                })
                            }
                        })
                        break;
                    case 'adduser':
                        app.callApi({
                            url: 'ticket/addUser/?id=' + options.id,
                            success(res: resGoexpatsApi) {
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
                        break;
                    case 'adduserPromo':
                        app.callApi({
                            url: 'promo/addUser/?id=' + options.id,
                            success(res: resGoexpatsApi) {
                                if (res.data.success) {
                                    app.showModal({
                                        title: "TICKET_SUCCESS",
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: 'MODAL_OK',
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/promo/promos'
                                            })
                                        }
                                    })
                                } else {
                                    app.showModal({
                                        title: 'MODAL_ERROR',
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: "MODAL_OK",
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/promo/promos'
                                            })
                                        },
                                    })
                                }
                            }
                        })
                        break;
                    default:
                        break;
                }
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
        return {
            title: "Scan",
            path: app.getPath()
        }
    }
})