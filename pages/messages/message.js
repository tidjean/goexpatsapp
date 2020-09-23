var messageService = require('../../services/messageService.js')
var user = require('../../services/user.js')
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
        focus: false,
        showNoNotification: false,
        version: Math.floor((Math.random() * 100) + 1)
    },
    changeMessage(e) {
        this.setData({
            message: e.detail.value,
            focus: true
        })
    },
    send() {
        var that = this
        var message = this.data.message
        var uid = this.data.uid

        wx.showNavigationBarLoading({})
        
        this.setData({
            message: '',
            messages: this.data.messages,
            focus: true
        })

        wx.requestSubscribeMessage({
            tmplIds: [app.globalData.subscription['message']],
            complete: function (res) {
                console.log(res)
            }
        })

        wx.getSetting({
            withSubscriptions: true,
            success(res) {
                console.log(res)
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

        that.setData({
            focus: true
        })
        
        user.getUser(userData => {
            this.data.messages.push({
                message,
                doInterval: false,
                profile: "sender",
                user: {
                    userImg: userData.userImg
                }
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
                focus: true
            })
        })
    },
    unfocus() {
        this.setData({
            focus: false
        })
    },
    infocus() {
        this.setData({
            focus: true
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
                    for (var i = 0; i < messages.length; i++) {
                        if (messages[i].profile == 'receiver') {
                            var receiver = messages[i].user.name
                            break
                        }
                    }
                    that.setData({
                        messages,
                        receiver,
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