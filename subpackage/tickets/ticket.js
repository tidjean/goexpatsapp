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
        showOAFollow: false,
        ln: {}
    },
    showQr: function (e) {
        var that = this
        var index = e.currentTarget.dataset.index
        if (that.data.tickets[index].status == 1) {
            var images = []
            that.data.tickets.forEach(ticket => {
                if (ticket.status == 1) {
                    images.push(ticket.qrcode)
                }
            });
            if (images.length > 0) {
                wx.previewImage({
                    current: that.data.tickets[index].qrcode,
                    urls: images
                })
            }
        } else {
            app.modalError("TICKET_CANNOT_SCAN")
        }
    },
    gotoListing() {
        app.navigate2({
            url: '/pages/page/go?id=' + this.data.ticket.listing.id
        })
    },
    addUser() {
        var that = this
        app.loading()
        var url = 'ticket/getAddUserQRCode/?id=' + that.data.ticket.id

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
        var test = false
        that.data.ticket.matrices.forEach(element => {
            if (element.nb > 0) {
                test = true
            }
        });
        if (test) {
            ticketService.buy(that.data.ticket)
        } else {
            app.modalError("TICKET_SELECT_AT_LEAST_ONE")
        }
    },
    addNb(e) {
        var that = this
        var index = e.currentTarget.dataset.index

        if (that.data.ticket.matrices[index].canAdd) {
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
    edit() {
        app.navigate2({
            url: './addTicket?id=' + this.data.ticket.id
        })
    },
    delete() {
        app.showModal({
            confirmText: 'MODAL_OK',
            content: 'MODAL_TICKET_DELETE',
            cancelText: "MODAL_NO",
            showCancel: true,
            title: 'MODAL_TICKET_DELETE_TITLE',
            success: (res) => {
                if (res.confirm) {
                    ticketService.deleteFn(this.data.ticket.id, () => {
                        app.redirect('/subpackage/tickets/tickets')
                    })
                }
            },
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
                        url: 'ticket/removeUser/?id=' + that.data.ticket.id + '&uid=' + id,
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
        app.loading()
        app.callApi({
            url: 'ticket/moderation/?id=' + that.data.ticket.id + '&state=' + e.currentTarget.dataset.state,
            success: () => {
                that.getTicket()
            }
        })
    },
    getTicket() {
        var that = this
        ticketService.get(this.data.id, ticket => {
            that.setData({
                ticket
            })

            if (ticket.isOwner) {
                userService.isFellowingOfficialAccountPlus(function (r) {
                    if (!r.fellowing) {
                        that.setData({
                            showOAFollow: true
                        })
                    }
                })
            }

            that.totalFn()

            ticketService.getUserTickets(ticket.id, tickets => {
                that.setData({
                    tickets
                })
            })
        })
    },
    chat(e) {
        console.log(e)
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
                    ticketService.refund(e.currentTarget.dataset.tid, function () {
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
    payScannedOwner() {
        var that = this
        ticketService.payScannedOwner(that.data.ticket.id, function () {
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
        ticketService.changeOwner(that.data.ticket.id, uid, () => {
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

        var myBoughtTicket = 0
        Object.keys(that.data.ticket.listTicket).forEach(key => {
            if (that.data.ticket.listTicket[key].user.id = that.data.user.id) {
                myBoughtTicket++
            }
        });
        that.data.ticket.matrices.forEach((matrix, i) => {
            //calculate the total
            total += matrix.nb * matrix.price

            //set the class for the +
            that.data.ticket.matrices[i].canAdd =
                (that.data.ticket.quantity == '' ||
                    !(totalTicket == that.data.ticket.left || that.data.ticket.matrices[i].nb == that.data.ticket.matrices[i].left)) &&
                (that.data.ticket.uniq == 0 || (totalTicket + myBoughtTicket == 0))
        });
        this.setData({
            ticket: that.data.ticket,
            total
        })
    },
    onLoad: function (options) {
        var that = this

        that.setData({
            id: options.id
        })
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

                    that.getTicket()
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
        // var that = this
        // if (!this.data.load) {
        //     that.getTicket()
        // }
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
        var api = wx.getStorageSync('api')
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
        }
    },
    onShareTimeline: function () {
        var api = wx.getStorageSync('api')
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
        }
    }
})