// tickets.js
var user = require('../../services/user.js')
var ticketService = require('../../services/ticketService')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        tickets: [],
        expired: [],
        currentTab: 'tickets',
        amount: -1,
        load: true,
        login: false,
        urlApi: app.globalData.urlApi,
        displayMenu: false
    },
    history() {
        this.setData({
            currentTab: "history"
        })
    },
    scan() {
        ticketService.scan()
    },
    loggin() {
        var that = this
        app.loading()
        app.callApi({
            url: 'ticket/getAll/',
            success: function (resT) {
                that.setData({
                    tickets: resT.data.obj
                })
                app.loading(false)
            },
            fail: function (res) {
                app.loading(false)
            },
        })

        app.callApi({
            url: 'ticket/getExpired/',
            success: function (resT) {
                that.setData({
                    expired: resT.data.obj,
                })
            },
        })
    },
    goAccount() {
        app.navigate2({
            url: '/subpackage_admin/account/account',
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
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        app.onLoad()

        var that = this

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