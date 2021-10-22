var placeService = require('../../services/placeService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        s: {},
        ln: {

            pyName: "ADDLISTING_PY_NAME",
            cnName: "ADDLISTING_CN_NAME",
            phone: "ADDLISTING_PHONE",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
            email: "ADDLISTING_EMAIL",
            workingHours: "ADDLISTING_WORKING_HOURS",
            back: "COMMON_BACK"
        },
        showButton: true
    },

    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validPlace3: function () {
        var that = this
        this.setData({
            showButton: false
        })

        var tmplIds = [
            app.globalData.subscription['accept'],
            app.globalData.subscription['reject'],
            app.globalData.subscription['message']
        ]
        console.log('temp;ates', tmplIds)


        wx.requestSubscribeMessage({
            tmplIds,
            complete: function () {

                if (typeof that.data.s.id != 'undefined' && that.data.s.id > 0) {
                    placeService.edit(() => {
                        wx.reLaunch({
                            url: '/subpackage/addListing/marketing?type=place&id=' + that.data.s.id
                        })
                    })
                } else {
                    placeService.add(r => {
                        wx.reLaunch({
                            url: '/subpackage/addListing/marketing?type=place&id=' + r.id
                        })
                    })
                }
            }
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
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
                this.setData({
                    ln
                })
            })
        })

        var s = wx.getStorageSync('dataPost')
        that.setData({
            s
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