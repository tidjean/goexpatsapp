const app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        showShareMenu: {
            type: Boolean,
            default: false
        },
        noShare: {
            type: Number,
            value: 1
        },
        isCard: {
            type: Boolean,
            value: false
        },
        card: String,
        path: String
    },

    /**
     * Component initial data
     */
    data: {
        showShareMoment: false,
        modalShare: false
    },

    /**
     * Component methods
     */
    methods: {
        closePop() {
            var that = this
            that.setData({
                showShareMenu: false,
                modalShare: false
            })
            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                shareCard: that.data.path
            })
        },
        showShareMoment() {
            wx.showModal({
                confirmColor: 'confirmColor',
                confirmText: 'Ok',
                content: 'Click on the menu "..." on the top right, then click on "share on moment.',
                showCancel: false,
                title: 'Explain',
            })
        },
        getQrcode() {
            var that = this
            app.loading()
            app.callApi({
                url: 'object=poster&action=qrcodeLink',
                method: "POST",
                data: {
                    path: that.data.path
                },
                success: function (res) {
                    app.loading(false)
                    wx.previewImage({
                        urls: [res.data.url],
                    })
                },
            })
        },
        getLink() {
            var that = this
            var path = that.data.path
            wx.showModal({
                cancelText: 'Close',
                confirmText: 'Copy',
                content: path + ' - appId:' + app.globalData.appId,
                showCancel: true,
                title: 'Link',
                success(res) {
                    if (res.confirm) {
                        that.copyLink()
                    }
                }
            })
        },
        copyLink() {
            wx.setClipboardData({
                data: this.data.path + ' - appId:' + app.globalData.appId,
            })
            wx.showToast({
                title: 'Copied.',
                icon: 'success',
                duration: 2000
            })
        },
        share() {
            var that = this

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                shareCard: that.data.path
            })

            this.setData({
                modalShare: true
            })
        }
    },
    ready() {
        var that = this

        wx.getSystemInfo({
            success: function (res) {
                if (res.platform != 'ios') {
                    that.setData({
                        showShareMoment: true
                    })
                }
            }
        })
    }
})