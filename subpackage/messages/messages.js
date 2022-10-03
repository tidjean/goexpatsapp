var messageService = require('../../services/messageService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        conversations: [],
        version: Math.floor((Math.random() * 100) + 1)
    },
    goConversation(e) {
        wx.requestSubscribeMessage({
            tmplIds: [app.globalData.subscription['message']],
            complete() {
                app.navigate2({
                    url: './message?uid=' + e.currentTarget.dataset.uid,
                })
            }
        })

    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this
        messageService.getConversations(conversations => {
            that.setData({
                conversations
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

    }
})