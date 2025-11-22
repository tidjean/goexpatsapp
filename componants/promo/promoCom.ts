import * as promoService from '../../services/promoService.js'
import * as userService from '../../services/userService.js'

let app = getApp<IAppOption>()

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
        support: app.globalData.support,
        showConditionModal: false,
        showListModal: false,
        user: <User>{},
    },

    /**
     * Component methods
     */
    methods: {
        delete() {
            promoService.del(this.data.promo.id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]

                // If the current page exposes a getAll() method, call it to refresh
                // the promo list in-place. Otherwise preserve legacy behavior.
                if (page && typeof (page as any).getAll === 'function') {
                    ;(page as any).getAll()
                    return
                }

                if (page && page.route && page.route.includes('moderation') && typeof (page as any).getModeration === 'function') {
                    ;(page as any).getModeration()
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
            var that = this
            userService.getUser(userData => {
                if (userData.account == 'registered') {
                    promoService.getQrcode(this.data.promo.id, (u) => {
                        if (u.action == 'qrcode') {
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
                                success() {
                                    app.showModal({
                                        title: 'MODAL_TRANSACTION_SUCCEED',
                                        content: 'PROMO_THANK_PURCHASE',
                                        showCancel: false,
                                        confirmText: "MODAL_OK",
                                        success() {
                                            app.refresh()
                                        }
                                    })
                                }
                            })
                        } else if (u.action == 'member') {
                            var pages = getCurrentPages()
                            var page = pages[pages.length - 1]
                            page.showBuyMembership()
                        }
                    })
                } else {
                    that.setData({
                        login: true
                    })
                }
            })

        },
        addStaff() {
            var that = this
            app.loading()
            promoService.getAddUserQRCode(this.data.promo.id, (res: any) => {
                // apiCall passes the response object (obj) directly to fnExec
                // legacy endpoint returns { url: string }
                if (res && res.url) {
                    wx.previewImage({
                        current: '',
                        urls: [res.url]
                    })
                }
                app.loading(false)
            })
        },
        showCondition() {
            this.setData({
                showConditionModal: true
            })
        },
        payOwner() {
            promoService.payOnwer(this.data.promo.id)
        },
        showList() {
            this.setData({
                showListModal: true
            })
        },
        refund(e: WechatMiniprogram.BaseEvent) {
            var transaction = e.currentTarget.dataset.transaction
            promoService.refund(transaction, () => {
                app.refresh()
            })
        },
        showBuyMembership() {
            this.setData({
                showModalMembership: true
            })
        },
        buyMembership(e: WechatMiniprogram.BaseEvent) {
            var id = e.currentTarget.dataset.id
            promoService.prepaidMembership(id, res => {
                wx.requestPayment({
                    timeStamp: res.timeStamp,
                    nonceStr: res.nonceStr,
                    package: res.package,
                    signType: 'MD5',
                    paySign: res.paySign,
                    success() {
                        app.showModal({
                            title: 'MODAL_TRANSACTION_SUCCEED',
                            content: 'MEMBERSHIP_THANK_PURCHASE',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success() {
                                app.refresh()
                            }
                        })
                    }
                })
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