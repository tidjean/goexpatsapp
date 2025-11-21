import * as userService from '../../services/userService'
import * as ticketService from '../ticketService'

const app = getApp<IAppOption>()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        id: '',
        tickets: <TicketDef[]>[],
        ticket: <TicketDef>{},
        load: true,
        matrix: false,
        showOAFollow: false,
        ln: {},
        user: <User>{},
        nb_user_ticket: 0
    },
    showQr(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var index = e.currentTarget.dataset.index
        if (that.data.tickets[index].status == 1) {
            var images = <string[]>[]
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
            success(res: resGoexpatsApi) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.obj.url]
                })
                app.loading(false)
            }
        })
    },
    buy() {
        var that = this
        var test = false
        that.data.ticket.matrices.forEach(element => {
            if ((element.nb ?? 0) > 0) {
                test = true
            }
        });
        if (test) {
            ticketService.buy(that.data.ticket)
        } else {
            app.modalError("TICKET_SELECT_AT_LEAST_ONE")
        }
    },
    addNb(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var index = e.currentTarget.dataset.index

        if (that.data.ticket.matrices[index].canAdd) {
            if (that.data.ticket.matrices[index] && typeof that.data.ticket.matrices[index].nb == 'number') {
                var nb = that.data.ticket.matrices[index].nb || 0
                nb++
                that.data.ticket.matrices[index].nb = nb
            }
            this.totalFn()
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    lessNb(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var index = e.currentTarget.dataset.index

        if (!(that.data.ticket.matrices[index].nb == 0)) {
            var nb = that.data.ticket.matrices[index].nb || 0
            nb--
            that.data.ticket.matrices[index].nb = nb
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
    removeUser(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var id = e.currentTarget.dataset.id
        app.showModal({
            title: 'TICKET_REMOVE',
            content: 'TICKET_ARE_YOU_SURE',
            showCancel: true,
            cancelText: 'TICKET_NO',
            confirmText: 'TICKET_YES',
            success(res) {
                if (res.confirm) {
                    app.loading()
                    app.callApi({
                        url: 'ticket/removeUser/?id=' + that.data.ticket.id + '&uid=' + id,
                        success() {
                            app.loading(false)
                            app.refresh()
                        }
                    })
                }
            },
        })
    },
    moderations(e: WechatMiniprogram.BaseEvent) {
        var that = this
        app.loading()
        app.callApi({
            url: 'ticket/' + that.data.ticket.shifu_id + '/moderation',
            data: { state: e.currentTarget.dataset.state },
            method: "PUT",
            success: () => {
                that.getTicket()
            }
        })
    },
    getTicket() {
        var that = this
        // Validate ticket id before calling API
        const id = this.data.ticket.id || this.data.ticket.shifu_id
        console.log('Fetching ticket with id:', this.data.ticket)
        if (!id || typeof id !== 'number' || isNaN(id) || id <= 0) {
            // Stop loading and show a user-friendly error
            app.loading(false)
            app.modalError('TICKET_INVALID_ID')
            return
        }

        ticketService.get(id, ticket => {
            that.setData({
                ticket
            })

            if (ticket.isOwner === true) {
                userService.isFellowingOfficialAccountPlus(function (r) {
                    if (!r) {
                        that.setData({
                            showOAFollow: true
                        })
                    }
                })
            }

            that.totalFn()

            ticketService.getUserTickets(ticket.id, tickets => {
                var nb_user_ticket = 0
                tickets.forEach((t: TicketDef) => {
                    if (t.status != -3) {
                        nb_user_ticket++
                    }
                });
                that.setData({
                    tickets,
                    nb_user_ticket
                })
            })
        })
    },
    chat(e: WechatMiniprogram.BaseEvent) {
        app.navigate2({
            url: '/subpackage/messages/message?uid=' + e.currentTarget.dataset.uid
        })
    },
    refund(e: WechatMiniprogram.BaseEvent) {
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
            }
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
    searchUser(e: WechatMiniprogram.Input) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e: WechatMiniprogram.BaseEvent) {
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
            var nb = matrix.nb || 0
            totalTicket += nb
        });

        var myBoughtTicket = 0
        if (that.data.ticket.listTicket) {
            Object.keys(that.data.ticket.listTicket).forEach((key: string) => {
                const ticket = that.data.ticket.listTicket![key as keyof typeof that.data.ticket.listTicket];
                if (ticket && typeof ticket === 'object' && 'user' in ticket && ticket.user.uid === that.data.user.uid) {
                    myBoughtTicket++
                }
            });
        }
        that.data.ticket.matrices.forEach((matrix, i) => {
            //calculate the total
            var nb = matrix.nb || 0
            total += nb * (matrix.price ?? 0)

            //set the class for the +
            that.data.ticket.matrices[i].canAdd =
                (!(totalTicket == that.data.ticket.left || that.data.ticket.matrices[i].nb == (that.data.ticket.matrices[i].left ?? 0))) &&
                (that.data.ticket.uniq === false || (totalTicket + myBoughtTicket == 0))
        });
        this.setData({
            ticket: that.data.ticket,
            total
        })
    },
    onLoad(options) {
        var that = this
        var ticket = <TicketDef>{}
        if (options.id) {
            const idNum = Number(options.id)
            // If id cannot be converted to a positive number, leave empty and handle in getTicket
            ticket.id = Number.isFinite(idNum) ? idNum : ''
        }
        that.setData({
            ticket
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
                }
            }
            that.getTicket()

            that.setData({
                isAdmin: userData.isAdmin
            })
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
        this.setData({
            load: false
        })
    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        // var that = this
        // if (!this.data.load) {
        //     that.getTicket()
        // }
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        var api = wx.getStorageSync('api')
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
            imageUrl: this.data.ticket.image
        }
    },
    onShareTimeline() {
        var api = wx.getStorageSync('api')
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
            imageUrl: this.data.ticket.image
        }
    }
})