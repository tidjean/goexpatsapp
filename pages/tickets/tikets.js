// tikets.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        tickets: [],
        expired: [],
        fidelities: [],
        buyTickets: [],
        discounts: [],
        currentTab: '',
    },
    goTicket: function(event) {
        wx.navigateTo({
            url: 'ticket?id=' + event.currentTarget.dataset.id,
        })
    },
    tab: function(event) {
        this.setData({
            currentTab: event.currentTarget.dataset.tab,
            voucherClass: '',
            fidelityClass: '',
            discountClass: '',
            ticketClass: '',
        });
        switch (event.currentTarget.dataset.tab) {
            case 'voucher':
                this.setData({
                    voucherClass: 'active'
                });
                break;
            case 'fidelity':
                this.setData({
                    fidelityClass: 'active'
                });
                break;
            case 'discount':
                this.setData({
                    discountClass: 'active'
                });
                break;
            case 'ticket':
                this.setData({
                    ticketClass: 'active'
                });
                break;
        }
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        wx.showNavigationBarLoading();
        if (options.currentTab != '') {
            that.setData({
                currentTab: options.currentTab
            })
        }

        user.getUser(function(user) {
            if (user.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please create an account to access your wallet.',
                    confirmText: "Ok",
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
                wx.showLoading({
                    title: 'Loading',
                    mask: true
                });
                wx.showNavigationBarLoading();
                wx.request({
                    url: app.globalData.urlApi + 'api.php?object=ticket&action=getAll&id=' + user.uid,
                    success: function(resT) {
                        that.setData({
                            fidelities: resT.data.obj['fidelity'],
                            tickets: resT.data.obj['tickets'],
                            expired: resT.data.obj['expired'],
                            buyTickets: resT.data.obj['buyTickets']
                        });
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();
                    },
                    fail: function(res) {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();
                    },
                })
            }
        });
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {

    }
})