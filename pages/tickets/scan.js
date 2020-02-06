var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },
    scan() {
        wx.scanCode({
            onlyFromCamera: true,
            success: function(res) {
                console.log(res)
                if (typeof res.path == 'undefined') {
                    wx.showModal({
                        title: 'Error/错误',
                        content: 'You need to scan a GoExpats QRcode',
                        showCancel: false,
                        confirmText: 'Ok',
                    })
                } else {
                    wx.navigateTo({
                        url: '/' + res.path,
                        complete: function(res) {},
                    })
                }
            }
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this

        user.getUser(function(user) {
            if (user.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'No account/帐号不存在',
                    content: 'Please create an account/创建一个帐户',
                    confirmText: "Ok/创建",
                    showCancel: false,
                    success: function(res) {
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
                    success: function(res) {
                        var title = ''
                        if (res.data.success) {
                            that.setData({
                                message: res.data.message
                            })
                            // wx.showModal({
                            //     title: 'Succes/成功',
                            //     content: 'Ticket valided, do you want to continu scanning?',
                            //     showCancel: true,
                            //     cancelText: 'No',
                            //     confirmText: 'Yes',
                            //     success: function(res2) {
                            //         if (res2.confirm) {
                            //             
                            //         } else {
                            //             wx.reLaunch({
                            //                 url: '/pages/index/index',
                            //             })
                            //         }
                            //     },
                            // })
                        } else {
                            wx.showModal({
                                title: 'Error',
                                content: res.data.message,
                                showCancel: false,
                                confirmText: 'Ok',
                                success: function(res) {
                                    wx.navigateTo({
                                        url: '/pages/tickets/tikets',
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