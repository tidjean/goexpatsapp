var messageService = require('../../services/messageService.js')
var user = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {
        messages: [],
        message: "",
        doInterval: true
    },
    changeMessage(e) {
        console.log(e)
        this.setData({
            message: e.detail.value
        })
    },
    send() {
        var that = this
        var message = this.data.message
        var uid = this.data.uid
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
        this.setData({
            message: '',
            messages: this.data.messages
        })
        wx.pageScrollTo({
            scrollTop: 9999999,
            duration: 300
        })

        messageService.sendMessage(uid, message, r => {
            that.data.setData({
                doInterval: true
            })
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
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
        }, 3000);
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