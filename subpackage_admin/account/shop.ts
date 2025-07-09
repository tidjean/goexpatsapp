// Converted from JS to TS
// TODO: Add proper TypeScript types

var classifiedService = require('../../services/classifiedService.js')
var user = require('../../services/userService')
var messageService = require('../../services/messageService.js')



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
        var that = this
        getApp<IAppOption>().loading()
        var status = e.currentTarget.dataset.status
        var id = e.currentTarget.dataset.sid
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
        var that = this
        var tmpItem = that.data.purchases[e.currentTarget.dataset.index]
        var support = getApp<IAppOption>().globalData.support
        var message = "I want to report the item: " + tmpItem.title + "(id:" + tmpItem.id + ") from the user: " + tmpItem.userid
        messageService.sendMessage(support, message, r => {
            getApp<IAppOption>().navigate2({
                url: '/subpackage/messages/message?uid=' + support,
            })
        })
    },
    valideCharity(e) {
        var that = this
        var id = e.currentTarget.dataset.id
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
        var that = this
        var id = options.id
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
                        fail: (res) => { },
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
        var that = this
        var app = getApp()
        var nb = 0
        that.data.products.forEach(p => {
            if (p.sold == 0) {
                nb++
            }
        })
        var title = ''
        if (nb == 0) {
            title = that.data.products[0].user.name + '\'s shop'
        } else if (nb == 1) {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' product)'
        } else {
            title = that.data.products[0].user.name + '\'s shop. (' + nb + ' products)'
        }
        console.log(getApp<IAppOption>().globalData.urlApi + "../" + getApp<IAppOption>().globalData.imagePath + 'marketpic/' + that.data.id + '/thumb.jpg')
        return {
            title,
            imageUrl: getApp<IAppOption>().globalData.urlApi + "../" + getApp<IAppOption>().globalData.imagePath + 'marketpic/' + that.data.id + '/thumb.jpg',
        }
    },
    onShareTimeline() {
        var that = this
        var app = getApp()
        var nb = 0
        that.data.products.forEach(p => {
            if (p.sold == 0) {
                nb++
            }
        })
        var title = ''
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