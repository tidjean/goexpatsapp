var messageService = require('../services/messageService.js')
var listingService = require('../../services/listingService.js')
var user = require('../../services/user.js')
const languageService = require('../../services/languageService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        messages: [],
        message: "",
        doInterval: true,
        displayShare: false,
        showNoNotification: false,
        version: Math.floor((Math.random() * 100) + 1)
    },
    changeMessage(e) {
        this.setData({
            message: e.detail.value
        })
    },
    send() {
        var that = this
        var message = this.data.message
        var uid = this.data.uid

        wx.showNavigationBarLoading({})

        this.setData({
            message: '',
            messages: this.data.messages
        })

        wx.requestSubscribeMessage({
            tmplIds: [app.globalData.subscription['message']]
        })

        wx.getSetting({
            withSubscriptions: true,
            success(res) {
                if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['message']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
                    that.setData({
                        showNoNotification: true
                    })
                } else {
                    that.setData({
                        showNoNotification: false
                    })
                }
            }
        })

        user.getUser(userData => {
            this.data.messages.push({
                message,
                type: 'text',
                doInterval: false,
                profile: "sender",
                user: {
                    userImg: userData.userImg
                }
            })
            that.setData({
                messages: that.data.messages
            })
        })

        wx.hideNavigationBarLoading({})

        wx.pageScrollTo({
            scrollTop: 9999999,
            duration: 300
        })

        messageService.sendMessage(uid, message, r => {
            that.setData({
                doInterval: true,
            })
        })
    },
    copyMessage(e) {
        wx.setClipboardData({
            data: e.currentTarget.dataset.message,
        })
    },
    sendMike() {
        var that = this
        that.setData({
            message: "#mike"
        })
        that.send()

        that.setData({
            message: "MESSAGE_AFTER_SEND_QRCODE"
        })
        that.send()

        // wx.getSystemInfo({
        //     success: (result) => {
        //         if (result.version < '8.0.3') {
        //             that.setData({
        //                 message: "MESSAGE_WEIXIN_VERSION_NEED_UPDATE"
        //             })
        //             that.send()
        //             that.setData({
        //                 message: "https://www.wechat.com"
        //             })
        //             that.send()
        //         }
        //     },
        // })
    },
    share() {
        this.setData({
            displayShare: true
        })
    },
    openImg(e) {
        wx.previewImage({
            urls: [e.currentTarget.dataset.medias[0]],
        })
    },
    closeShare() {
        this.setData({
            displayShare: false
        })
    },
    search(e) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events']).concat(results['classifieds']).concat(results['articles'])
            that.setData({
                results: r,
                query: e.detail.value
            })
        })
    },
    selectListing(e) {
        var that = this
        var item = e.currentTarget.dataset.val
        that.setData({
            message: "#share-" + item.id,
            displayShare: false
        })
        that.send()
    },
    goShare(e) {
        var lid = e.currentTarget.dataset.id
        app.navigate2({
            url: "/pages/page/go?id=" + lid
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        wx.hideShareMenu({})

        user.getUser(userData => {
            if (userData.account != 'registered') {
                that.setData({
                    login: true
                })
            } else {
                messageService.getConversation(options.uid, messages => {
                    that.setData({
                        isAdmin: userData.isAdmin,
                        messages,
                        receiver: messages[0].user,
                        uid: options.uid
                    })

                    wx.pageScrollTo({
                        scrollTop: 9999999,
                        duration: 300
                    })
                })
                setInterval(() => {
                    if (that.data.doInterval) {
                        messageService.getConversation(options.uid, messages => {
                            if (messages.length != that.data.messages.length && that.data.doInterval) {
                                that.setData({
                                    messages
                                })
                                wx.pageScrollTo({
                                    scrollTop: 9999999,
                                    duration: 300
                                })
                            }
                        })
                    }
                }, 3000)
            }
        })
    },
    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {},

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {
        this.setData({
            doInterval: false
        })
    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {
        this.setData({
            doInterval: false
        })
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