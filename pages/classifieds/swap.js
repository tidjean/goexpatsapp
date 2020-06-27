var classifiedService = require('../../services/classifiedService.js');
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {
        displayItemsList: false
    },
    openItemList() {
        var that = this
        classifiedService.getMyItemToSwap(myItems => {
            that.setData({
                myItems,
                displayItemsList: true
            })
            if (myItems.length == 1) {
                that.setData({
                    myItem: that.data.myItems[0]
                })
            }
        })
    },
    selectItem(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        for (var i = 0; i < that.data.myItems.length; i++) {
            if (that.data.myItems[i].id == id) {
                var myItem = that.data.myItems[i]
            }
        }
        classifiedService.getItemToSwap(id, items => {
            this.setData({
                displayItemsList: false,
                myItem,
                items,
                indexItem: 0
            })
        })
    },
    next(e) {
        var that = this
        var action = e.currentTarget.dataset.action
        var fromId = this.data.myItem.swap.swap_id
        var toId = this.data.items[that.data.indexItem].swap.swap_id
        if (action != 0) {
            classifiedService.setSwapAction(fromId, toId, action, r => {})
        }
        var indexItem = this.data.indexItem + 1
        if (indexItem == this.data.items.length) {
            indexItem = 0
        }
        this.setData({
            indexItem
        })
    },
    onClose() {
        this.setData({
            displayItemsList: false
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        this.openItemList()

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

    }
})