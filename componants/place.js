// componants/place.js
var userService = require('../services/user.js')
var listingService = require('../services/listingService.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        noaction: {
            type: Boolean,
            default: false
        },
        index: {
            type: Boolean,
            value: false
        },
    },

    /**
     * Component initial data
     */
    data: {
        vote: {},
        showShareMenu: false,
        user: {},
        card: {
            isCard: true,
            path: '',
            title: '',
            type: 'place',
            isListing: true,
            lid: 0
        }
    },

    /**
     * Component methods
     */
    methods: {
        goto: function (event) {
            if (!this.data.noaction) {
                app.navigate2({
                    url: '/pages/places/place?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPicuresF: function (e) {
            var index = e.currentTarget.dataset.index
            var urls = []
            this.data.art.medias.forEach(function (e, i) {
                // http simple, not https
                urls.push(e)
            })
            wx.previewImage({
                current: urls[index], // 当前显示图片的http链接
                urls: urls // 需要预览的图片http链接列表 
            })
        },
        vote: function (event) {
            var data = {
                listing_id: event.currentTarget.dataset.id,
                master_id: this.data.vote.id
            }
            userService.getUser(function (userData) {

                if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                    app.showModal({
                        title: 'MODAL_NEED_REGISTER',
                        content: 'MODAL_CREATE_ACCOUNT_TO_VOTE',
                        showCancel: true,
                        cancelText: "MODAL_NO",
                        confirmText: "MODAL_OK",
                        success: function (res) {
                            if (res.confirm) {
                                app.navigate2({
                                    url: '/subpackage_admin/account/account',
                                })
                            }
                        },
                    })
                } else {
                    app.loading(false)
                    app.callApi({
                        url: 'place/vote/?code=' + userData.wechatId,
                        data: data,
                        method: 'POST',
                        success: function (res) {
                            if (res.data.success) {
                                app.showModal({
                                    title: 'MODAL_THANK_YOU',
                                    content: 'MODAL_THANK_YOU_FOR_YOUR_VOTE',
                                    confirmText: 'MODAL_OK',
                                    showCancel: false,
                                    complete: function () {
                                        app.navigate2({
                                            url: '/pages/places/place?id=' + event.currentTarget.dataset.id
                                        })
                                    },
                                })
                            } else {
                                modalError(res.data.message)
                            }
                        },
                        complete: function () {
                            app.loading(false)
                        },
                    })
                }
            })
        },
        moderation(e) {
            var that = this
            listingService.moderation(that.data.art.id, e.currentTarget.dataset.state, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        chat() {
            app.navigate2({
                url: '/subpackage/messages/message?uid=' + this.data.art.userid
            })
        },
        share() {
            var that = this
            var path = '/pages/page/go?id=' + that.data.art.id + '&api=' + app.getApi()
            that.data.card.path = path
            that.data.card.title = that.data.art.title
            that.data.card.medias = that.data.art.medias
            that.data.card.lid = that.data.art.id

            that.setData({
                showShareMenu: true,
                card: that.data.card
            })
        },
    },
    ready() {
        userService.getUser(user => {
            this.setData({
                user
            })
        })
    }
})