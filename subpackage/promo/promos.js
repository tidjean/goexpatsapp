var promoService = require('../../services/promoService.js')
var userService = require('../../services/userService')

var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        tab: 'deal',
        promos: [],
        card: {},
        showModalMembership: false
    },
    changeTab(e) {
        this.setData({
            tab: e.currentTarget.dataset.tab
        })
    },
    showBuyMembership() {
        if (this.data.member == false || this.data.member == null) {
            this.setData({
                showModalMembership: true
            })
        }
    },
    buyMembership(e) {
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
    },
    showMenu() {
        this.setData({
            displayMenu: true
        })
    },
    scan() {
        promoService.scan()
    },
    history() {
        promoService.getAllHistory(promos => {
            this.setData({
                promos
            })
        })
    },
    onLoad(options) {
        app.onLoad()

        userService.getUser(user => {
            this.setData({
                user
            })
        })

        promoService.getAll(promos => {
            this.setData({
                promos
            })
            var deal = false
            var free = false
            promos.forEach(element => {
                if (element.type == 'deal') {
                    deal = true
                }
                if (element.type == 'free') {
                    free = true
                }
                this.setData({
                    showTabs: (deal && free) ? true : false
                })
            });
        })

        promoService.getMembershipCard(res => {
            this.setData({
                card: res.card,
                member: res.user
            })
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareTimeline() {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        }
    },

    onShareAppMessage() {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        }
    }
})