// pages/report/report.js
var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            type: "REPPORT_TYPE"
        }
    },

    submit: function (e) {
        if (e.detail.value.report == '') {
            app.modalError("MODAL_DESCRIPTION_REPPORT")
        }
        app.loading()

        var userData = user.getUser()
        var data = {
            report: e.detail.value.report,
            user: userData.nickName,
            userId: userData.uid
        }
        app.callApi({
            url: 'object=content&action=report',
            data: data,
            method: 'POST',
            dataType: 'json',
            responseType: 'text',
            success: function (res) {
                wx.navigateBack({
                    delta: 1,
                })
                app.loading(false)
                app.ln("MODAL_REPPORT_SENT", str => {
                    wx.showToast({
                        title: str,
                        icon: 'success',
                        duration: 2000,
                    })
                })
            },
        })
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        // var userData = user.getUser()
        // var date = Date.now()
        // var data = {
        //     userId: userData.uid,
        //     url: '/page/report',
        //     params: '',
        //     session: userData.session,
        //     time: new Date().toISOString().slice(0, 19).replace('T', ' ')
        // }
        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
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