var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            contact: "ADDLISTING_CONTACT",
            phone: "ADDLISTING_PHONE",
            email: "ADDLISTING_EMAIL",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
            back: "COMMON_BACK"
        },
        showButton: true
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                that.setData({
                    ln
                })
            })
        })

        var s = wx.getStorageSync('dataPost')
        app.loading()
        if (typeof s.contactInfoDl == 'undefined' && typeof s.id == 'undefined') {
            user.getCOntactClassfied(ret => {
                s = Object.assign(s, ret)
                s.contactInfoDl = true
                that.setData({
                    s
                })
                wx.setStorageSync('dataPost', s)
            })
        } else {
            app.loading(false)
            that.setData({
                s
            })
        }
    },

    submit: function (e) {
        app.loading()
        var that = this
        that.setData({
            showButton: false
        })
        if (typeof that.data.s.id != 'undefined' && that.data.s.id > 0) {
            classifiedService.edit(() => {
                wx.reLaunch({
                    url: '/subpackage/addListing/marketing?type=classified&id=' + that.data.s.id
                })
            })
        } else {
            classifiedService.add(r => {
                wx.reLaunch({
                    url: '/subpackage/addListing/marketing?type=classified&id=' + r.id
                })
            })
        }
    },
    back() {
        wx.navigateBack({
            delta: 1,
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