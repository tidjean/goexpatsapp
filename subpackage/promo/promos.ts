import * as promoService from '../../services/promoService'
import * as userService from '../../services/userService'

let app = getApp<IAppOption>()

Page({

    /**
     * Page initial data
     */
    data: {
        tab: 'deal',
        promos: [],
        card: {},
        showModalMembership: false,
        member: null,
        pagination: {
            page: 0,
            count: 0
        },
        history: false,
    },
    changeTab(e: WechatMiniprogram.BaseEvent) {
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
        promoService.getAllHistory(0, (promos: any, pagination: any) => {
            this.setData({
                promos,
                pagination,
                history: true
            })
        })
    },
    pagination(e: WechatMiniprogram.TouchEvent) {
        let page = e.currentTarget.dataset.index

        if (this.data.history) {
            promoService.getAllHistory(0, (promos: any, pagination: any) => {
                this.setData({
                    promos,
                    pagination,
                    history: true
                })
            })
        } else {
            promoService.getAll(page, (promos, pagination) => {
                this.setData({
                    promos,
                    pagination
                })
            })
        }

        //scroll to the top
        wx.pageScrollTo({
            scrollTop: 0
        })
    },
    onLoad() {
        app.onLoad()

        userService.getUser(user => {
            this.setData({
                user
            })
        })

        promoService.getAll(0, (promos, pagination) => {
            this.setData({
                promos,
                pagination
            })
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