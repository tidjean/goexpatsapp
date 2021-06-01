// pages/tickets/ticket.js
var userService = require('../../services/user.js')
var ticketService = require('../../services/ticketService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        ticket: null,
        load: true,
        matrix: false,
        ln: {
            addStaff: "TICKET_ADD_STAFF"
        }
    },
    showQr: function () {
        var that = this
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: [that.data.ticket.qrImage]
        })
    },
    goPlace: function (event) {
        app.navigate2({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    goEvent: function (event) {
        app.navigate2({
            url: '../events/event?id=' + event.currentTarget.dataset.id
        })
    },
    addUser() {
        var that = this
        app.loading()
        var url = 'object=ticket&action=getAddUserQRCode&id=' + that.data.ticket.mid
        if (that.data.claim != false) {
            url += '&matrix=1'
        }
        app.callApi({
            url,
            success: function (res) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.url]
                })
                app.loading(false)
            }
        })
    },
    claim() {
        var that = this
        var ticket = require('../../services/ticketService.js')
        ticket.claim(that.data.ticket.id)
    },
    buyTicket() {
        var that = this
        var max = that.data.ticket.left
        if (that.data.ticket.left == 'Unlimited') {
            max = 9999
        }
        that.data.ticket.nb = 1
        that.setData({
            max,
            ticket: that.data.ticket,
            showBuyNumber: true
        })
    },
    buy() {
        var that = this
        var ticket = require('../../services/ticketService.js')
        ticket.buy(that.data.ticket.id, that.data.ticket.nb, function () {
            app.navigate2({
                url: '../tickets/ticket?id=' + that.data.ticket.id
            })
        })
    },

    onChangeNbTicket: function (e) {
        var that = this
        that.data.ticket.nb = e.detail.value
        this.setData({
            ticket: that.data.ticket
        })
    },
    onClosePopupTicket: function () {
        this.setData({
            showBuyNumber: false
        })
    },
    addTicket: function (e) {
        var that = this
        if (that.data.ticket.left == 'Unlimited' || that.data.ticket.nb < that.data.ticket.left) {
            that.data.ticket.nb += 1;
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    removeTicket: function (e) {
        var that = this
        if (that.data.ticket.nb > 1) {
            that.data.ticket.nb -= 1;
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    removeUser(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        app.showModal({
            title: 'TICKET_REMOVE',
            content: 'TICKET_ARE_YOU_SURE',
            showCancel: true,
            cancelText: 'TICKET_NO',
            confirmText: 'TICKET_YES',
            success: function (res) {
                if (res.confirm) {
                    app.loading()
                    app.callApi({
                        url: 'object=ticket&action=removeUser&id=' + that.data.ticket.id + '&uid=' + id,
                        success: function (res) {
                            app.loading(false)
                            var pages = getCurrentPages()
                            app.navigate2({
                                url: '/' + pages[pages.length - 1].route + "?id=" + that.data.ticket.id
                            })
                        }
                    })
                }
            },
            fail: function (res) {},
            complete: function (res) {},
        })
    },
    moderations(e) {
        var that = this
        app.callApi({
            url: 'object=ticket&action=moderation&id=' + that.data.ticket.id + '&state=' + e.currentTarget.dataset.state,
            success: (res) => {
                that.getTicket()
            }
        })
    },
    getTicket() {
        var that = this
        var url = 'object=ticket&action=get&id=' + this.data.ticket.id
        if (that.data.matrix) {
            url += 'object=ticket&action=get&id=' + this.data.ticket.id + '&matrix=1'
        }
        app.callApi({
            url: url,
            success: function (res) {
                res.data.obj.nb = 1
                that.setData({
                    ticket: res.data.obj,
                })
            }
        })
    },
    chat(e) {
        app.navigate2({
            url: '/pages/messages/message?uid=' + e.currentTarget.dataset.uid
        })
    },
    refund(e) {
        app.showModal({
            cancelText: "MODAL_CANCEL",
            confirmText: "MODAL_OK",
            content: 'MODAL_ARE_YOU_SURE',
            showCancel: true,
            title: "MODAL_CONFIRM",
            success: (result) => {
                if (result.confirm) {
                    var that = this
                    ticketService.refound(e.currentTarget.dataset.tid, function () {
                        that.getTicket()
                    })
                }
            },
        })
    },
    payOwner() {
        var that = this
        ticketService.payOnwer(that.data.ticket.id, function () {
            that.getTicket()
        })
    },
    ShowsearchUser() {
        this.setData({
            displayUserSearch: true
        })
    },
    searchUser(e) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e) {
        var that = this
        var uid = e.currentTarget.dataset.val
        var matrix = that.data.matrix ? 1 : 0
        ticketService.changeOwner(that.data.ticket.id, uid, matrix, () => {
            app.callApi({
                url: 'object=ticket&action=get&id=' + that.data.ticket.id + '&matrix=' + matrix,
                success: function (res) {
                    res.data.obj.nb = 1
                    app.loading(false)
                    that.setData({
                        ticket: res.data.obj,
                    })
                    that.onClose()
                }
            })
        })
    },

    onClose() {
        this.setData({
            displayUserSearch: false,
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
            })
        })

        userService.getUser(function (userData) {
            that.setData({
                user: userData
            })
            if (userData) {
                if (userData.account != 'registered') {
                    that.setData({
                        login: true
                    })
                } else {
                    that.setData({
                        user: userData
                    })
                    var url = 'object=ticket&action=get&id=' + options.id
                    if (typeof options.mid != 'undefined') {
                        url = 'object=ticket&action=get&id=' + options.mid + '&matrix=1'
                        that.setData({
                            matrix: true
                        })
                    }
                    app.loading()
                    app.callApi({
                        url: url,
                        success: function (res) {
                            res.data.obj.nb = 1
                            app.loading(false)
                            that.setData({
                                ticket: res.data.obj,
                            })
                        }
                    })
                }
            }

            that.setData({
                isAdmin: userData.isAdmin
            })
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
        var that = this
        if (!this.data.load) {
            that.getTicket()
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
    onShareAppMessage: function () {
        return {
            title: 'Wallet',
            imageUrl: '/pictures/menu/wallet.png',
            path: '/pages/tickets/tickets',
            success: function (res) {},
            fail: function (res) {}
        }
    },
    onShareTimeline: function () {
        return {
            title: 'Wallet',
            imageUrl: '/pictures/menu/wallet.png',
            path: '/pages/tickets/tickets',
            success: function (res) {},
            fail: function (res) {}
        }
    }
})