// componants/ticketCom.js
var user = require('../services/user.js');

Component({
    /**
     * Component properties
     */
    properties: {
        ticket: Object,
        login: Boolean,
        showBuyNumber: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        ticket: {},
        login: false,
        showBuyNumber: false,
    },

    /**
     * Component methods
     */
    methods: {
        goTicket: function() {
            var that = this
            if (that.data.ticket.id > 0) {
                if (that.data.ticket.claim == false) {
                    wx.navigateTo({
                        url: '../tickets/ticket?id=' + that.data.ticket.id,
                    })
                } else {
                    wx.navigateTo({
                        url: '../tickets/ticket?mid=' + that.data.ticket.id,
                    })
                }
            }
        },
        showQr: function() {
            var that = this;
            user.getUser(function(userData) {
                if (userData.account == 'registered') {
                    switch (that.data.ticket.claim) {
                        case "buy":
                            if (that.data.ticket.left > 0 || that.data.ticket.left == 'Unlimited') {
                                // wx.showModal({
                                //     title: 'Buy ticket(s)',
                                //     content: 'Do you want to buy one or more ticket?',
                                //     showCancel: true,
                                //     cancelText: 'One',
                                //     confirmText: 'More',
                                //     success: function(res) {
                                //         if (res.confirm) {
                                //             wx.navigateTo({
                                //                 url: '../tickets/ticket?mid=' + that.data.ticket.id
                                //             })
                                //         } else {
                                //             var ticket = require('../services/ticketService.js');
                                //             ticket.buy(that.data.ticket.id, 1, function() {})
                                //         }
                                //     },
                                //     fail: function(res) {},
                                //     complete: function(res) {},
                                // })
                                that.setData({
                                    nbTicket: 1,
                                    showBuyNumber: true
                                })
                            }
                            break;
                        case "claim":
                            var ticket = require('../services/ticketService.js')
                            ticket.claim(that.data.ticket.id)
                            break;
                        default:
                            var img = that.data.ticket.qrImage
                            img = img.replace('qr.png', 'qr_white.png')
                            wx.previewImage({
                                current: '', // 当前显示图片的http链接
                                urls: [img]
                            })
                            break;
                    }
                } else {
                    that.setData({
                        login: true
                    })
                }
            })
        },
        onChangeNbTicket: function(e) {
            this.setData({
                nbTicket: e.detail.value,
            })
        },
        onClosePopupTicket: function(){
            this.setData({
                showBuyNumber: false
            })
        },
        buy: function() {
            var ticket = require('../services/ticketService.js');
            var that = this
            if (typeof that.data.nbTicket == 'undefined') {
                that.setData({
                    nbTicket: 1
                })
            }

            ticket.buy(that.data.ticket.id, that.data.nbTicket, function() {})
        }
    }
})