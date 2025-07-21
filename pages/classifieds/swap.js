// Converted from JS to TS
// TODO: Add proper TypeScript types
var classifiedService = require('../../services/classifiedService.js');
var user = require('../../services/userService');
Page({
    /**
     * Page initial data
     */
    data: {
        customBar: getApp().globalData.CustomBar,
        displayItemsList: false,
        moveX: 0,
        // centerX: 10,
        // position: 'middle',
        dlo: 0,
        lo: 0,
        dloF: 0,
        loF: 0,
        item2: {},
        classMoving: 'backMiddle',
        displayMatch: false,
    },
    openItemList() {
        var that = this;
        user.getUser(userData => {
            if (userData.account == 'registered') {
                classifiedService.getMyItemToSwap(myItems => {
                    that.setData({
                        myItems,
                        displayItemsList: true
                    });
                    if (myItems.length == 1) {
                        that.setData({
                            myItem: that.data.myItems[0]
                        });
                    }
                });
            }
            else {
                that.setData({
                    login: true
                });
            }
        });
    },
    selectItem(e) {
        var that = this;
        var id = e.currentTarget.dataset.id;
        for (var i = 0; i < that.data.myItems.length; i++) {
            if (that.data.myItems[i].id == id) {
                var myItem = that.data.myItems[i];
            }
        }
        wx.requestSubscribeMessage({
            tmplIds: [
                getApp().globalData.subscription['swap'],
                getApp().globalData.subscription['message']
            ],
            complete: res => {
                classifiedService.getItemToSwap(id, items => {
                    this.setData({
                        displayItemsList: false,
                        myItem,
                        items,
                        indexItem: 0
                    });
                    that.getUnderItem();
                });
            }
        });
    },
    next(e) {
        var that = this;
        if (that.data.myItem != null) {
            var fromId = this.data.myItem.swap.swap_id;
            var toId = this.data.items[that.data.indexItem].swap.swap_id;
            var action = 0;
            if (typeof e == "number") {
                action = e;
            }
            else {
                action = e.currentTarget.dataset.action;
            }
            if (action != 0 && that.data.user.account == 'registered') {
                classifiedService.setSwapAction(fromId, toId, action, (r) => {
                    this.data.items.splice(this.data.indexItem, 1);
                    if (r.result == 1) {
                        that.setData({
                            match: r.match,
                            displayMatch: true
                        });
                    }
                    this.setData({
                        items: that.data.items,
                        loF: 0,
                        dloF: 0,
                        classMoving: 'originMiddle'
                    });
                    that.getUnderItem();
                });
            }
            else {
                var indexItem = this.data.indexItem + 1;
                if (indexItem == this.data.items.length) {
                    indexItem = 0;
                }
                this.setData({
                    indexItem,
                    lo: 0,
                    dlo: 0,
                    classMoving: 'originMiddle'
                });
                that.getUnderItem();
                setTimeout(function () {
                    that.setData({
                        loF: 0,
                        dloF: 0
                    });
                }, 2000);
            }
        }
        else {
            var indexItem = this.data.indexItem + 1;
            if (indexItem == this.data.items.length) {
                indexItem = 0;
            }
            this.setData({
                indexItem,
                loF: 0,
                dloF: 0,
                classMoving: 'originMiddle'
            });
            that.getUnderItem();
            setTimeout(function () {
                that.setData({
                    loF: 0,
                    dloF: 0
                });
            }, 2000);
        }
    },
    like() {
        var that = this;
        this.setData({
            dlo: 0,
            lo: 0,
            moveX: 0,
            classMoving: 'leaveRight'
        });
        setTimeout(function () {
            that.next(1);
        }, 1000);
    },
    nope() {
        var that = this;
        this.setData({
            dlo: 0,
            lo: 0,
            moveX: 0,
            classMoving: 'leaveLeft'
        });
        setTimeout(function () {
            that.next(-1);
        }, 1000);
    },
    onClose() {
        if (this.data.myItem.id > 0) {
            this.setData({
                displayItemsList: false,
                displayMatch: false
            });
        }
    },
    getUnderItem() {
        var that = this;
        var item2 = {};
        if (this.data.items.length > this.data.indexItem + 1) {
            item2 = this.data.items[this.data.indexItem + 1];
        }
        else {
            item2 = this.data.items[0];
        }
        that.setData({
            item2
        });
    },
    skip() {
        var that = this;
        this.setData({
            displayItemsList: false,
            myItem: {}
        });
        wx.showModal({
            title: 'No item',
            content: 'You need an item to swap, but you can see items blablabla...',
            confirmText: "Ok",
            showCancel: false
        });
        classifiedService.getItemToSwap(0, items => {
            that.setData({
                displayItemsList: false,
                myItem: null,
                items,
                indexItem: 0
            });
            that.getUnderItem();
        });
    },
    move(e) {
        var that = this;
        var x = e.touches[0].clientX;
        if (that.data.moveXorigin == 0) {
            that.setData({
                moveXorigin: x
            });
        }
        var dx = x - that.data.moveXorigin;
        that.setData({
            moveX: dx
        });
        if (dx > 0) {
            var lo = dx / (that.data.screenWidth / 3);
            this.setData({
                lo: lo * lo,
                dlo: 0
            });
        }
        else {
            var dlo = dx / (that.data.screenWidth / 3);
            this.setData({
                lo: 0,
                dlo: dlo * dlo
            });
        }
    },
    touchstart(e) {
        this.setData({
            moveXorigin: 0,
            classMoving: ''
        });
    },
    longtap(e) {
        var that = this;
        if (that.data.moveX < (this.data.screenWidth / 3) && that.data.moveX > 0 - (this.data.screenWidth / 3)) {
            this.setData({
                dlo: 0,
                lo: 0,
                moveX: 0,
                classMoving: 'backMiddle'
            });
        }
        else if (that.data.moveX <= 0 - (this.data.screenWidth / 3)) {
            this.nope();
        }
        else if (that.data.moveX >= (this.data.screenWidth / 3)) {
            this.like();
        }
    },
    swapAction(e) {
        switch (e.currentTarget.dataset.action) {
            case 'decline':
                classifiedService.changeSwapActionStatus(this.data.match.action_swap_id, '-2');
                this.data.classified.swap.match.Mstatus = -2;
                this.setData({
                    classified: this.data.classified,
                    displayMatch: false
                });
                break;
            case 'confirm':
                classifiedService.changeSwapActionStatus(this.data.match.action_swap_id, '2');
                this.data.classified.swap.match.Mstatus = 2;
                this.setData({
                    classified: this.data.classified,
                    displayMatch: false
                });
                break;
            case 'discuss':
                getApp().navigate2({
                    url: '/subpackage/messages/message?uid=' + this.data.match.user.id,
                });
                break;
            default:
                break;
        }
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this;
        wx.getSystemInfo({
            success(res) {
                that.setData({
                    screenWidth: res.windowWidth,
                    center: (res.windowWidth / 3) - 50,
                    centerX: (res.windowWidth / 3) - 50
                });
            }
        });
        user.getUser(userData => {
            if (userData.account != 'registered') {
                that.skip();
            }
            else {
                this.openItemList();
            }
            that.setData({
                user: userData
            });
        });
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
    },
    onShareTimeline() {
    }
});
