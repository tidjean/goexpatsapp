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
        card: {
            type: Object,
            default: {
                path: app.getPath(),
                isCard: false,
                isListing: false,
                lid: 0,
            }
        }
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
                shareCard: {
                    path: that.data.card.path,
                }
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
                    path: that.data.card.path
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
            var path = that.data.card.path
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
                data: this.data.card.path + ' - appId:' + app.globalData.appId,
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
                shareCard: {
                    path: that.data.card.path,
                    title: that.data.card.title,
                    image: that.data.card.img
                }
            })

            this.setData({
                modalShare: true
            })
        }
    },
    ready() {
        var that = this

        if (that.data.card == null) {
            that.data.card = {
                path: app.getPath(),
                isCard: false
            }
            that.setData({
                card: that.data.card

            })
        }

        wx.getSystemInfo({
            success: function (res) {
                if (res.platform != 'ios') {
                    that.setData({
                        showShareMoment: true
                    })
                }
            }
        })

        if (!that.data.card.isCard) {
            //test if we are in a listing page
            var pages = getCurrentPages()
            var route = pages[pages.length - 1].route

            if (typeof pages[pages.length - 1].options.id != 'undefined' &&
                (route.includes('places/place') ||
                    route.includes('events/event') ||
                    route.includes('classifieds/classified') ||
                    route.includes('arts/art'))) {
                that.data.card.isListing = true
                that.data.card.lid = pages[pages.length - 1].options.id
                that.setData({
                    card: that.data.card
                })
            }
        }
    }
})