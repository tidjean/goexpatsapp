// componants/place.js
var user = require('../services/user.js')
var listingService = require('../services/listingService.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        number: Number,
        vote: Object,
        noaction: Boolean,
        index: {
            type: Boolean,
            value: false
        },
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        number: 0,
        vote: {},
        noaction: false
    },

    /**
     * Component methods
     */
    methods: {
        goto: function (event) {
            if (!this.data.noaction) {
                app.navigate2({
                    url: '../places/place?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPicuresF: function (e) {
            var index = e.currentTarget.dataset.index
            var urls = []
            this.data.art.pictures.forEach(function (e, i) {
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
            user.getUser(function (userData) {

                if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                    wx.showModal({
                        title: 'Need to be register',
                        content: 'Please create or link your account first to be abble to vote',
                        showCancel: true,
                        cancelText: 'No',
                        confirmText: 'Ok',
                        success: function (res) {
                            if (res.confirm) {
                                app.navigate2({
                                    url: '/pages/account/account',
                                })
                            }
                        },
                    })
                } else {
                    wx.showLoading({
                        title: 'Loading ....',
                        mask: true
                    })
                    wx.showNavigationBarLoading()
                    app.callApi({
                        url: 'object=place&action=vote&code=' + userData.wechatId,
                        data: data,
                        method: 'POST',
                        success: function (res) {
                            if (res.data.success) {
                                wx.showModal({
                                    title: 'Thank you',
                                    content: 'Thank you for your vote',
                                    confirmText: 'you\'re welcome',
                                    showCancel: false,
                                    complete: function (res) {
                                        app.navigate2({
                                            url: '../places/place?id=' + event.currentTarget.dataset.id
                                        })
                                    },
                                })
                            } else {
                                wx.showModal({
                                    title: 'Oops...',
                                    content: res.data.message,
                                    showCancel: false,
                                    confirmText: 'Ok'
                                })
                            }
                        },
                        fail: function (res) {},
                        complete: function (res) {
                            wx.hideLoading()
                            wx.hideNavigationBarLoading()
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
                url: '/pages/messages/message?uid=' +  this.data.art.userid
            })
        }
    }
})