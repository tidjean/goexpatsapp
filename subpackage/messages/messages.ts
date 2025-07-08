// Converted from JS to TS
// TODO: Add proper TypeScript types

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
    onLoad() {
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

    }
})