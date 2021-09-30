// tickets.js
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
        })
        switch (event.currentTarget.dataset.tab) {
            case 'voucher':
                this.setData({
                    voucherClass: 'active'
                })
                break;
            case 'fidelity':
                this.setData({
                    fidelityClass: 'active'
                })
                break;
            case 'discount':
                this.setData({
                    discountClass: 'active'
                })
                break;
            case 'ticket':
                this.setData({
                    ticketClass: 'active'
                })
                break;
        }
    },
    scan() {
        wx.scanCode({
            onlyFromCamera: true,
            success: function (res) {
                if (typeof res.path == 'undefined') {
                    app.modalError('TICKET_SCAN_GOEXPAT_CODE')
                } else {
                    if (res.path.indexOf('&api=')) {
                        var pos = res.path.indexOf('&api=')
                        var api = res.path.substring(pos + 5)
                        app.changeAPI(api, '/' + res.path)
                    } else {
                        app.navigate2({
                            url: '/' + res.path
                        })
                    }
                }
            },
            complete(res) {
                console.log(res)
            }
        })
    },
    add() {
        app.navigate2({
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
                    discounts: resT.data.obj['discount'],
                    buyTickets: resT.data.obj['sell']
                })
                app.loading(false)

                app.callApi({
                    url: 'object=ticket&action=getExpired',
                    success: function (resT) {
                        that.setData({
                            expired: resT.data.obj,
                        })
                    },
                })

            },
            fail: function (res) {
                app.loading(false)
            },
        })
    },
    goAccount() {
        app.navigate2({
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
        app.onLoad(options)

        var that = this
        app.loading()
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
                app.loading(false)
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
        })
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
            })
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
    onShareAppMessage() {
        return {
            title: 'Wallet',
            path: app.getPath(),
        }
    },
    onShareTimeline() {
        return {
            title: 'Wallet',
            path: app.getPath(),
        }
    }
})