"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const userService = __importStar(require("../../services/userService"));
const ticketService = __importStar(require("../ticketService"));
const app = getApp();
Page({
    /**
     * 页面的初始数据
     */
    data: {
        id: '',
        tickets: [],
        ticket: {},
        load: true,
        matrix: false,
        showOAFollow: false,
        ln: {},
        user: {},
        nb_user_ticket: 0
    },
    showQr(e) {
        var that = this;
        var index = e.currentTarget.dataset.index;
        if (that.data.tickets[index].status == 1) {
            var images = [];
            that.data.tickets.forEach(ticket => {
                if (ticket.status == 1) {
                    images.push(ticket.qrcode);
                }
            });
            if (images.length > 0) {
                wx.previewImage({
                    current: that.data.tickets[index].qrcode,
                    urls: images
                });
            }
        }
        else {
            app.modalError("TICKET_CANNOT_SCAN");
        }
    },
    gotoListing() {
        app.navigate2({
            url: '/pages/page/go?id=' + this.data.ticket.listing.id
        });
    },
    addUser() {
        var that = this;
        app.loading();
        var url = 'ticket/getAddUserQRCode/?id=' + that.data.ticket.id;
        app.callApi({
            url,
            success(res) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.obj.url]
                });
                app.loading(false);
            }
        });
    },
    buy() {
        var that = this;
        var test = false;
        that.data.ticket.matrices.forEach(element => {
            if ((element.nb ?? 0) > 0) {
                test = true;
            }
        });
        if (test) {
            ticketService.buy(that.data.ticket);
        }
        else {
            app.modalError("TICKET_SELECT_AT_LEAST_ONE");
        }
    },
    addNb(e) {
        var that = this;
        var index = e.currentTarget.dataset.index;
        if (that.data.ticket.matrices[index].canAdd) {
            if (that.data.ticket.matrices[index] && typeof that.data.ticket.matrices[index].nb == 'number') {
                var nb = that.data.ticket.matrices[index].nb || 0;
                nb++;
                that.data.ticket.matrices[index].nb = nb;
            }
            this.totalFn();
            this.setData({
                ticket: that.data.ticket
            });
        }
    },
    lessNb(e) {
        var that = this;
        var index = e.currentTarget.dataset.index;
        if (!(that.data.ticket.matrices[index].nb == 0)) {
            var nb = that.data.ticket.matrices[index].nb || 0;
            nb--;
            that.data.ticket.matrices[index].nb = nb;
            this.totalFn();
            this.setData({
                ticket: that.data.ticket
            });
        }
    },
    edit() {
        app.navigate2({
            url: './addTicket?id=' + this.data.ticket.id
        });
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
                        app.redirect('/subpackage/tickets/tickets');
                    });
                }
            },
        });
    },
    removeUser(e) {
        var that = this;
        var id = e.currentTarget.dataset.id;
        app.showModal({
            title: 'TICKET_REMOVE',
            content: 'TICKET_ARE_YOU_SURE',
            showCancel: true,
            cancelText: 'TICKET_NO',
            confirmText: 'TICKET_YES',
            success(res) {
                if (res.confirm) {
                    app.loading();
                    app.callApi({
                        url: 'ticket/removeUser/?id=' + that.data.ticket.id + '&uid=' + id,
                        success() {
                            app.loading(false);
                            app.refresh();
                        }
                    });
                }
            },
        });
    },
    moderations(e) {
        var that = this;
        app.loading();
        app.callApi({
            url: 'ticket/moderation/?id=' + that.data.ticket.id + '&state=' + e.currentTarget.dataset.state,
            success: () => {
                that.getTicket();
            }
        });
    },
    getTicket() {
        var that = this;
        ticketService.get(this.data.ticket.id, ticket => {
            that.setData({
                ticket
            });
            if (ticket.isOwner === true) {
                userService.isFellowingOfficialAccountPlus(function (r) {
                    if (!r) {
                        that.setData({
                            showOAFollow: true
                        });
                    }
                });
            }
            that.totalFn();
            ticketService.getUserTickets(ticket.id, tickets => {
                var nb_user_ticket = 0;
                tickets.forEach((t) => {
                    if (t.status != -3) {
                        nb_user_ticket++;
                    }
                });
                that.setData({
                    tickets,
                    nb_user_ticket
                });
            });
        });
    },
    chat(e) {
        app.navigate2({
            url: '/subpackage/messages/message?uid=' + e.currentTarget.dataset.uid
        });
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
                    var that = this;
                    ticketService.refund(e.currentTarget.dataset.tid, function () {
                        that.getTicket();
                    });
                }
            }
        });
    },
    payOwner() {
        var that = this;
        ticketService.payOnwer(that.data.ticket.id, function () {
            that.getTicket();
        });
    },
    payScannedOwner() {
        var that = this;
        ticketService.payScannedOwner(that.data.ticket.id, function () {
            that.getTicket();
        });
    },
    ShowsearchUser() {
        this.setData({
            displayUserSearch: true
        });
    },
    searchUser(e) {
        var that = this;
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            });
        });
    },
    selectUser(e) {
        var that = this;
        var uid = e.currentTarget.dataset.val;
        ticketService.changeOwner(that.data.ticket.id, uid, () => {
            that.getTicket();
            that.onClose();
        });
    },
    onClose() {
        this.setData({
            displayUserSearch: false,
        });
    },
    totalFn() {
        var that = this;
        var total = 0;
        var totalTicket = 0;
        that.data.ticket.matrices.forEach(matrix => {
            var nb = matrix.nb || 0;
            totalTicket += nb;
        });
        var myBoughtTicket = 0;
        if (that.data.ticket.listTicket) {
            Object.keys(that.data.ticket.listTicket).forEach((key) => {
                const ticket = that.data.ticket.listTicket[key];
                if (ticket && typeof ticket === 'object' && 'user' in ticket && ticket.user.uid === that.data.user.uid) {
                    myBoughtTicket++;
                }
            });
        }
        that.data.ticket.matrices.forEach((matrix, i) => {
            //calculate the total
            var nb = matrix.nb || 0;
            total += nb * (matrix.price ?? 0);
            //set the class for the +
            that.data.ticket.matrices[i].canAdd =
                (!(totalTicket == that.data.ticket.left || that.data.ticket.matrices[i].nb == (that.data.ticket.matrices[i].left ?? 0))) &&
                    (that.data.ticket.uniq === false || (totalTicket + myBoughtTicket == 0));
        });
        this.setData({
            ticket: that.data.ticket,
            total
        });
    },
    onLoad(options) {
        var that = this;
        var ticket = {};
        if (options.id) {
            ticket.id = Number(options.id);
        }
        that.setData({
            ticket
        });
        app.onLoad();
        userService.getUser(function (userData) {
            that.setData({
                user: userData
            });
            if (userData) {
                if (userData.account != 'registered') {
                    that.setData({
                        login: true
                    });
                }
                else {
                    that.setData({
                        user: userData
                    });
                }
            }
            that.getTicket();
            that.setData({
                isAdmin: userData.isAdmin
            });
        });
    },
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
        this.setData({
            load: false
        });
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
        var api = wx.getStorageSync('api');
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
            imageUrl: this.data.ticket.image
        };
    },
    onShareTimeline() {
        var api = wx.getStorageSync('api');
        return {
            title: 'Wallet',
            path: '/subpackage/tickets/tickets' + '?api=' + api.api,
            imageUrl: this.data.ticket.image
        };
    }
});
