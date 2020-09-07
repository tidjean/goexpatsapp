// tikets.js
var user = require('../../services/user.js')
var app = getApp()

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
        amount: -1,
        load: true,
        login: false,
        urlApi: app.globalData.urlApi,
        imagePath: app.globalData.imagePath,
        displayMenu: false
    },
    tab: function (event) {
        this.setData({
            currentTab: event.currentTarget.dataset.tab,
            voucherClass: '',
            fidelityClass: '',
            discountClass: '',
            ticketClass: '',
            displayMenu: false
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
            success: function (res) {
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
                        success: function (res) {
                            console.log(res)
                        },
                        fail: function (res) {
                            console.log(res)
                        },
                        complete: function (res) {},
                    })
                }
            }
        })
    },
    add() {
        wx.navigateTo({
            url: 'addTicket',
        })
    },
    loggin() {
        var that = this
        app.loading()
        app.callApi({
            url: 'object=ticket&action=getAll',
            success: function (resT) {
                that.setData({
                    tickets: resT.data.obj['voucher'],
                    fidelities: resT.data.obj['addpoint'],
                    expired: resT.data.obj['expired'],
                    discounts: resT.data.obj['discount'],
                    buyTickets: resT.data.obj['sell']
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
            fail: function (res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },
    goAccount() {
        wx.navigateTo({
            url: '../account/account',
        })
    },
    showMenu() {
        this.setData({
            displayMenu: true
        })
    },
    onClose() {
        this.setData({
            displayMenu: false
        })
    },
    withdraw() {
        var that = this
        user.withdraw(res => {
            user.getAmountMoney(amount => {
                that.setData({
                    amount
                })
            })
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        wx.showNavigationBarLoading();
        if (typeof options.currentTab != 'undefined' && options.currentTab != '') {
            that.setData({
                currentTab: options.currentTab
            })
        }

        user.getUser(function (userData) {
            that.setData({
                user: userData
            })
            if (userData.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();

                that.setData({
                    login: true
                })
            } else {
                that.loggin()
                user.getAmountMoney(amount => {
                    that.setData({
                        amount
                    })
                })
            }
        });
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {
        this.setData({
            load: false
        })
    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {
        if (!this.data.load) {
            this.onLoad({
                currentTab: ""
            });
        }
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {},
    onShareTimeline() {}
})