// subpackage/tickets/ticket.js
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
    showQr: function (e) {
        var that = this
        console.log(e)
        var index = e.currentTarget.dataset.index
        var images = []
        that.data.tickets.forEach(ticket => {
           images.push(ticket.qrcode) 
        });
        wx.previewImage({
            current: that.data.tickets[index].qrcode, // 当前显示图片的http链接
            urls: images
        })
    },
    gotoListing() {
        app.navigate2({
            url: '/pages/pages/go?id=' + this.data.ticket.listing.id
        })
    },
    addUser() {
        var that = this
        app.loading()
        var url = 'object=ticket&action=getAddUserQRCode&id=' + that.data.ticket.id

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
    buy() {
        var that = this
        ticketService.buy(that.data.ticket)
    },
    addNb(e) {
        var that = this
        var index = e.currentTarget.dataset.index

        //test if the ticket max is booked
        var totalTicket = 0
        that.data.ticket.matrices.forEach(matrix => {
            totalTicket += matrix.nb
        });

        if (!(totalTicket == that.data.ticket.left || that.data.ticket.matrices[index].nb == that.data.ticket.matrices[index].left)) {
            that.data.ticket.matrices[index].nb++
            this.totalFn()
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    lessNb(e) {
        var that = this
        var index = e.currentTarget.dataset.index

        if (!(that.data.ticket.matrices[index].nb == 0)) {
            that.data.ticket.matrices[index].nb--
            this.totalFn()
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    edit(){
        app.navigate2({
            url: './addTicket?id=' + this.data.ticket.id
        })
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
                        success: function () {
                            app.loading(false)
                            app.refresh()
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
            url: '/subpackage/messages/message?uid=' + e.currentTarget.dataset.uid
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
            that.getTicket()
            that.onClose()
        })
    },

    onClose() {
        this.setData({
            displayUserSearch: false,
        })
    },
    totalFn() {
        var that = this
        var total = 0
        
        var totalTicket = 0
        that.data.ticket.matrices.forEach(matrix => {
            totalTicket += matrix.nb
        });

        that.data.ticket.matrices.forEach((matrix, i) => {
            //calculate the total
            total += matrix.nb * matrix.price

            //set the class for the +
            that.data.ticket.matrices[i].canAdd = (totalTicket == that.data.ticket.left || matrix.nb == matrix.left) ? false : true
        });
        this.setData({
            ticket: that.data.ticket,
            total
        })
    },
    onLoad: function (options) {
        var that = this

        app.onLoad()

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
                    var isMatrix = false
                    if (typeof options.mid != 'undefined') {
                        isMatrix = true
                        that.setData({
                            matrix: true
                        })
                    }
                    ticketService.get(isMatrix ? options.mid : options.id, isMatrix, ticket => {
                        that.setData({
                            ticket
                        })
                        that.totalFn()

                        ticketService.getUserTickets(ticket.id, tickets => {
                            that.setData({
                                tickets
                            })
                        })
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
            path: '/subpackage/tickets/tickets' + '?api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
        }
    },
    onShareTimeline: function () {
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
        }
    }
})