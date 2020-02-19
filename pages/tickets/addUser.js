var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        console.log('-----', options)
        user.getUser(function(user) {
            if (user.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'Account does not exist/帐号不存在',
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
                    url: 'object=ticket&action=addUser&id=' + options.id,
                    success: function(res) {
                        console.log(res)
                        if (res.data.success) {
                            wx.showModal({
                                title: 'Success/成功',
                                content: res.data.message,
                                showCancel: false,
                                confirmText: 'Ok',
                                success: function(res) {
                                    wx.navigateTo({
                                        url: '/pages/tickets/tikets'
                                    })
                                }
                            })
                        } else {
                            wx.showModal({
                                title: 'Error/错误',
                                content: res.data.message,
                                showCancel: false,
                                confirmText: 'Ok',
                                success: function(res) {
                                    console.log('asdfa')
                                    wx.navigateTo({
                                        url: '/pages/tickets/tikets',
                                        fail: function(res) {
                                            console.log(res)
                                        }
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