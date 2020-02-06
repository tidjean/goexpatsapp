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
        load: true,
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
    scan() {
        wx.scanCode({
            onlyFromCamera: true,
            success: function(res) {
                console.log(res)
                if (typeof res.path == 'undefined') {
                    wx.showModal({
                        title: 'Error',
                        content: 'You need to scan a GoExpats QRcode',
                        showCancel: false,
                        confirmText: 'Ok',
                    })
                } else {
                    wx.navigateTo({
                        url: '/' + res.path,
                        success: function(res) {
                            console.log(res)
                        },
                        fail: function(res) {
                            console.log(res)
                        },
                        complete: function(res) {},
                    })
                }
            }
        })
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
        if (typeof options.currentTab != 'undefined' && options.currentTab != '') {
            console.log('taaaabs:', typeof options.currentTab)
            that.setData({
                currentTab: options.currentTab
            })
        }

        user.getUser(function(user) {
            console.log(user)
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
                app.callApi({
                    url: 'object=ticket&action=getAll&id=' + user.uid,
                    success: function(resT) {
                        that.setData({
                            tickets: resT.data.obj['voucher'],
                            fidelities: resT.data.obj['addpoint'],
                            expired: resT.data.obj['expired'],
                            discount: resT.data.obj['discount'],
                            buyTickets: resT.data.obj['sell']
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
        this.setData({
            load: false
        })
    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {
        if (!this.data.load) {
            this.onLoad({
                currentTab: ""
            });
        }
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