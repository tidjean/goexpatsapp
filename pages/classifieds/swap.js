var classifiedService = require('../../services/classifiedService.js');
var app = getApp();

Page({

        /**
         * Page initial data
         */
        data: {
                customBar: app.globalData.CustomBar,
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
        changeSwipe(e) {

                console.log(e)
                var that = this
                var i = e.detail.current
                var action = 'Liked';
                if (i < that.data.indexItem || (that.data.indexItem == 0 && this.data.items.length)) {
                        action = "Not Liked"
                }
                this.setData({
                        indexItem: i
                })
                wx.showToast({
                        title: action,
                        icon: '',
                        image: '',
                        duration: 1000,
                        mask: true,
                        success: function(res) {},
                        fail: function(res) {},
                        complete: function(res) {},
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
                if (this.data.myItem.id > 0) {
                        this.setData({
                                displayItemsList: false
                        })
                }
        },
        skip() {
                this.setData({
                        displayItemsList: false,
                        myItem:{}
                })
                wx.showModal({
                        title: 'No item',
                        content: 'You need an item to swap, but you can see items blablabla...',
                        confirmText: 'Ok',
                        showCancel: false
                })
                classifiedService.getItemToSwap(0, items => {
                        this.setData({
                                displayItemsList: false,
                                myItem,
                                items,
                                indexItem: 0
                        })
                })
        },
        /**
         * Lifecycle function--Called when page load
         */
        onLoad: function(options) {
                this.openItemList()

        },

        /**
         * Lifecycle function--Called when page is initially rendered
         */
        onReady: function() {

        },

        /**
         * Lifecycle function--Called when page show
         */
        onShow: function() {

        },

        /**
         * Lifecycle function--Called when page hide
         */
        onHide: function() {

        },

        /**
         * Lifecycle function--Called when page unload
         */
        onUnload: function() {

        },

        /**
         * Page event handler function--Called when user drop down
         */
        onPullDownRefresh: function() {

        },

        /**
         * Called when page reach bottom
         */
        onReachBottom: function() {

        },

        /**
         * Called when user click on the top right corner to share
         */
        onShareAppMessage: function() {

        }
})