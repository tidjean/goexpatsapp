// componants/ticketCom.js
Component({
    /**
     * Component properties
     */
    properties: {
        ticket: Object
    },

    /**
     * Component initial data
     */
    data: {
        ticket: {}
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
                        complete(res){
                            console.log('---', res)
                        }
                    })
                }
            }
        },
        showQr: function() {
            var that = this;
            console.log(that.data.ticket.claim)
            switch (that.data.ticket.claim) {
                case "buy":
                    wx.showModal({
                        title: 'Buy ticket(s)',
                        content: 'Do you want to buy one or more ticket?',
                        showCancel: true,
                        cancelText: 'One',
                        confirmText: 'More',
                        success: function(res) {
                            if (res.confirm) {
                                wx.navigateTo({
                                    url: '../tickets/ticket?mid=' + that.data.ticket.id
                                })
                            } else {
                                var ticket = require('../services/ticketService.js');
                                ticket.buy(that.data.ticket.id, 1, function() {})
                            }
                        },
                        fail: function(res) {},
                        complete: function(res) {},
                    })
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

        },
    }
})