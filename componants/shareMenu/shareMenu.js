const app = getApp()
var userService = require('../../services/user')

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
        },
        showShareMoment() {
            app.showModal({
                title: 'MODAL_SHARE_MOMENT_TITLE',
                content: 'MODAL_SHARE_MOMENT_CONTENT',
                showCancel: false,
                confirmText: "MODAL_OK"
            })
        },
        getQrcode() {
            var that = this
            app.loading()
            app.callApi({
                url: 'poster/qrcodeLink/',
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
        share(img) {
            var that = this
            var page = getCurrentPages()[getCurrentPages().length - 1]
            var img = ''
            that.data.card.medias.forEach((element, i) => {
                if (element.type == 'photo') {
                    img = that.data.card.medias[i].src
                }
            });

            if (img == '') {
                img = app.globalData.urlApi + '/api//dist/pictures/defaultPicture.png'
            }
            page.setData({
                shareCard: {
                    path: that.data.card.path,
                    title: that.data.card.title,
                    image: img
                }
            })

            this.setData({
                modalShare: true
            })
        },
        shareNewImage() {
            var that = this
            wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sizeType: ['original', 'compressed'],
                sourceType: ['album'],
                success: (file) => {
                    var mediaService = require('../../services/mediaService.js')
                    var src = file.tempFiles[0].tempFilePath

                    mediaService.addOneMedia(0, 0, 'listing', src, 'photo', (res) => {
                        app.loading(false)
                        var page = getCurrentPages()[getCurrentPages().length - 1]
                        var img = res.obj.path

                        if (that.data.isCard) {
                            page.setData({
                                shareCard: {
                                    path: that.data.card.path,
                                    title: that.data.card.title,
                                    image: img
                                }
                            })
                        } else {
                            page.setData({
                                shareCard: {
                                    path: app.getPath(),
                                    title: '',
                                    image: img
                                }
                            })
                        }
                        this.setData({
                            modalShare: true
                        })
                    }, 1)
                }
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

        userService.getUser(user => {
            that.setData({
                isAdmin: user.isAdmin
            })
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