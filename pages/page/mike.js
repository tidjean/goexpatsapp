// pages/page/mike.js
Page({

    /**
     * Page initial data
     */
    data: {
        img:'https://dev.goexpats.com/components/com_goexpatsapi/mike.jpg',
        ln: {
            MIKE_QRCODE: "MIKE_QRCODE",
            MIKE_DOWNLOAD: "MIKE_DOWNLOAD"
        }
    },
    downlaodMike() {
        wx.previewImage({
            current: '', // The http link of the current image
            urls: [this.data.img] // The http links of the images to preview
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