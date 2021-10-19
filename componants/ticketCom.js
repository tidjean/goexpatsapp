// componants/ticketCom.js
var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        ticket: Object,
        login: Boolean,
        showBuyNumber: Boolean,
        home: Boolean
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
        goTicket: function () {
            var that = this
            if (that.data.ticket.id > 0) {
                if (that.data.ticket.claim == false) {
                    app.navigate2({
                        url: '/subpackage/tickets/ticket?id=' + that.data.ticket.id,
                    })
                } else {
                    app.navigate2({
                        url: '/subpackage/tickets/ticket?mid=' + that.data.ticket.id,
                    })
                }
            }
        },
        showQr: function () {
            var that = this
            user.getUser(function (userData) {
                if (userData.account == 'registered') {
                    switch (that.data.ticket.claim) {
                        case "buy":
                            if (that.data.home) {
                                that.goTicket()
                            } else {
                                var max = that.data.ticket.left
                                if (that.data.ticket.left == 'Unlimited') {
                                    max = 9999
                                }
                                if (that.data.ticket.left > 0 || that.data.ticket.left == 'Unlimited') {
                                    that.setData({
                                        max,
                                        nbTicket: 1,
                                        showBuyNumber: true
                                    })
                                }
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
        onChangeNbTicket: function (e) {
            this.setData({
                nbTicket: e.detail.value,
            })
        },
        onClosePopupTicket: function () {
            this.setData({
                showBuyNumber: false
            })
        },
        buy: function () {
            var ticket = require('../services/ticketService.js')
            var that = this

            if (typeof that.data.nbTicket == 'undefined') {
                that.setData({
                    nbTicket: 1
                })
            }

            ticket.buy(that.data.ticket.id, that.data.nbTicket, function () {})
        }
    }
})