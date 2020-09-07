var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var messageService = require('../../services/messageService.js')
var app = getApp()


Page({

    /**
     * Page initial data
     */
    data: {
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
        console.log(e)
        var that = this
        app.loading()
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
                app.loading(false)
            })
        })
    },
    report(e) {
        var that = this
        var tmpItem = that.data.purchases[e.currentTarget.dataset.index]
        var support = app.globalData.support
        var message = "I want to report the item: " + tmpItem.title + "(id:" + tmpItem.id + ") from the user: " + tmpItem.userid
        messageService.sendMessage(support, message, r => {
            wx.navigateTo({
                url: '/pages/messages/message?uid=' + support,
            })
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        var id = options.id
        user.getShop(id, products => {
            that.setData({
                products,
                id
            })
        })

        user.getUser(userData => {
            console.log(userData.uid, id)
            if (userData.uid == id) {
                user.getMyStuff(ret => {
                    that.setData({
                        myShop: true,
                        matches: ret.matches,
                        purchases: ret.purchases,
                        sales: ret.sales
                    })
                })
            }
            that.setData({
                user: userData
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
    onShareAppMessage: function () {
        var that = this;
        var app = getApp()
        return {
            title: that.data.products[0].user.name + '\'s shop. (' + that.data.products.length + ' Products)',
            imageUrl: app.globalData.urlApi + 'media/marketpic/' + that.data.id + '/thumb.jpg',
        }
    },
    onShareTimeline() {
        var that = this;
        var app = getApp()
        return {
            title: that.data.products[0].user.name + '\'s shop. (' + that.data.products.length + ' Products)',
            imageUrl: app.globalData.urlApi + 'media/marketpic/' + that.data.id + '/thumb.jpg',
        }
    }
})