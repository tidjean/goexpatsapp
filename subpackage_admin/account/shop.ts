// Converted from JS to TS
// TODO: Add proper TypeScript types

let classifiedService = require('../../services/classifiedService.js')
const user = require('../../services/userService')
let messageService = require('../../services/messageService.js')



Page({

    /**
     * Page initial data
     */
    data: {
        shopName: "My shop",
        products: {},
        matches: {},
        purchases: {},
        sales: {},
        myShop: false,
        purchaseExtend: false,
        salesExtend: false,
        matchesExtend: false,
    },
    extendPurchase() {
        this.setData({
            purchaseExtend: !this.data.purchaseExtend
        })
    },
    extendSales() {
        this.setData({
            salesExtend: !this.data.salesExtend
        })
    },
    extendMatches() {
        this.setData({
            matchesExtend: !this.data.matchesExtend
        })
    },
    changeSwap(e) {
        const that = this
        getApp<IAppOption>().loading()
        let status = e.currentTarget.dataset.status
        let id = e.currentTarget.dataset.sid
        classifiedService.changeSwapActionStatus(id, status, (r) => {
            user.getMyStuff(ret => {
                that.setData({
                    myShop: true,
                    matches: ret.matches,
                    purchases: ret.purchases,
                    sales: ret.sales
                })
                getApp<IAppOption>().loading(false)
            })
        })
    },
    report(e) {
        const that = this
        let tmpItem = that.data.purchases[e.currentTarget.dataset.index]
        let support = getApp<IAppOption>().globalData.support
        let message = "I want to report the item: " + tmpItem.title + "(id:" + tmpItem.id + ") from the user: " + tmpItem.userid
        messageService.sendMessage(support, message, r => {
            getApp<IAppOption>().navigate2({
                url: '/subpackage/messages/message?uid=' + support,
            })
        })
    },
    valideCharity(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                user.getMyStuff(ret => {
                    that.setData({
                        myShop: true,
                        matches: ret.matches,
                        purchases: ret.purchases,
                        sales: ret.sales
                    })
                })
            }
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        const that = this
        let id = options.id
        user.getUser(userData => {
            user.getShop(id, products => {
                that.setData({
                    products,
                    id
                })
                if (products.length == 0) {
                    getApp<IAppOption>().showModal({
                        cancelText: "MODAL_NO",
                        confirmText: "MODAL_OK",
                        content: 'You have nothing in your shop now, why don’t you sell something now',
                        showCancel: true,
                        title: 'Empty shop',
                        success: (result) => {
                            if (result.confirm) {
                                wx.redirectTo({
                                    url: '/subpackage_admin/addListing/addListing?type=sell'
                                })
                            }
                        },
                        complete: (res) => { },
                    })
                }

                if (userData.uid == id) {
                    user.getMyStuff(ret => {
                        that.setData({
                            myShop: true,
                            matches: ret.matches,
                            purchases: ret.purchases,
                            sales: ret.sales
                        })
                    })
                } else {
                    that.setData({
                        shopName: products[0].user.name + "' shop"
                    })
                }
            })

            that.setData({
                user: userData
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
    onShareAppMessage() {
        const that = this
        let app = getApp()
        let nb = 0
        that.data.products.forEach(p => {
            if (p.sold == 0) {
                nb++
            }
        })
        const title = ''
        if (nb == 0) {
            title = that.data.products[0].user.name + '\'s shop'
        } else if (nb == 1) {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' product)'
        } else {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' products)'
        }
        return {
            title,
            imageUrl: getApp<IAppOption>().globalData.mediasUrl + 'marketpic/' + that.data.id + '/thumb.jpg',
        }
    },
    onShareTimeline() {
        const that = this
        let app = getApp()
        let nb = 0
        that.data.products.forEach(p => {
            if (p.sold == 0) {
                nb++
            }
        })
        const title = ''
        if (nb == 0) {
            title = that.data.products[0].user.name + '\'s shop'
        } else if (nb == 1) {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' product)'
        } else {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' products)'
        }
        return {
            title,
            imageUrl: getApp<IAppOption>().globalData.urlApi + 'media/marketpic/' + that.data.id + '/thumb.jpg',
        }
    }
})