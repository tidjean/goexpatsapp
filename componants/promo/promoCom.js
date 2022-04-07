
var promoService = require('../../services/promoService.js')
var userService = require('../../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        promo: Object
    },

    /**
     * Component initial data
     */
    data: {

    },

    /**
     * Component methods
     */
    methods: {
        delete() {
            promoService.del(this.data.promo.id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        moderation() {
            promoService.moderation(this.data.promo.id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        qrcode() {
            promoService.getQrcode(this.data.promo.id, (u) => {
                if (u.action == 'qrcode'){
                    wx.previewImage({
                      urls: [u.qrcode],
                      current: 'current',
                      showmenu: false
                    })
                } else if (u.action == 'pay') {
                    wx.requestPayment({
                        timeStamp: u.pay.timeStamp,
                        nonceStr: u.pay.nonceStr,
                        package: u.pay.package,
                        signType: 'MD5',
                        paySign: u.pay.paySign,
                        success: function () {
                            app.showModal({
                                title: 'MODAL_TRANSACTION_SUCCEED',
                                content: 'PROMO_THANK_PURCHASE',
                                showCancel: false,
                                confirmText: "MODAL_OK",
                                success: function () {
                                    app.refresh()
                                }
                            })
                        }
                    })
                } else if (u.action == 'member'){
                    var pages = getCurrentPages()
                    var page = pages[pages.length - 1]
                    page.showBuyMembership()
                }
            })
        }
    }, 
    ready() {
        userService.getUser(user => {
            this.setData({
                user
            })
        })
    }
})