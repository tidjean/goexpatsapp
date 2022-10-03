var promoService = require('../../services/promoService.js')
var userService = require('../../services/user.js')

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
            console.log(res)
            wx.requestPayment({
                timeStamp: res.timeStamp,
                nonceStr: res.nonceStr,
                package: res.package,
                signType: 'MD5',
                paySign: res.paySign,
                success: function () {
                    app.showModal({
                        title: 'MODAL_TRANSACTION_SUCCEED',
                        content: 'MEMBERSHIP_THANK_PURCHASE',
                        showCancel: false,
                        confirmText: "MODAL_OK",
                        success: function () {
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
    onLoad: function (options) {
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
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareTimeline: function () {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        }
    },

    onShareAppMessage: function () {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        }
    }
})