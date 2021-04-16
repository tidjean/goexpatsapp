// componants/review.js
var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        click: {
            type: Boolean,
            value: false
        },
        border: {
            type: Boolean,
            value: false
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
        art: {},
        version: Math.floor((Math.random() * 100) + 1)
    },

    /**
     * Component methods
     */
    methods: {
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
        click: function () {
            if (this.data.click) {
                app.navigate2({
                    url: '/pages/page/go?id=' + this.data.art.idListing,
                })
            }
        },
        gallery() {
            var that = this
            app.navigate2({
                url: '/pages/gallery/gallery?id=' + this.data.art.idListing + '&rid=' + that.data.art.id,
            })
        },
        edit() {
            var that = this
            app.navigate2({
                url: '/pages/reviews/review_post?review=' + that.data.art.isReview + '&rid=' + that.data.art.id,
            })
        },

        delete() {
            var that = this
            app.showModal({
                title: 'MODAL_DELETE',
                content: 'MODAL_ARE_YOU_SURE',
                showCancel: true,
                cancelText: "MODAL_NO",
                content: "MODAL_YES",
                confirmColor: '',
                success: function (res) {
                    if (res.confirm) {
                        app.loading()

                        app.callApi({
                            url: 'object=review&action=delete&id=' + that.data.art.id,
                            success: function (res) {
                                var pages = getCurrentPages()
                                var page = pages[pages.length - 1];
                                var red = "/" + page.route + "?id=" + page.options.id

                                if (page.route.indexOf('moderation')) {
                                    page.getModeration()
                                } else {
                                    wx.redirectTo({
                                        url: red,
                                    })
                                }
                            },
                        })
                    }
                },
                fail: function (res) { },
                complete: function (res) {
                    app.loading(false)
                },
            })
        },
        validate() {
            var that = this
            app.loading()
            app.callApi({
                url: 'object=review&action=validate&id=' + that.data.art.id,
                success: function (res) {
                    var pages = getCurrentPages()
                    var page = pages[pages.length - 1];
                    var red = "/" + page.route + "?id=" + page.options.id

                    if (page.route.indexOf('moderation')) {
                        page.getModeration()
                    } else {
                        wx.redirectTo({
                            url: red,
                        })
                    }
                },
            })
        },
        showPopup() {
            if (this.data.art.userid > 0) {
                this.setData({
                    popVisible: true
                })
            }
        },
        c(e) {
            this.setData({
                popVisible: false
            })
        }
    },
    ready: function () {
        var that = this
        user.getUser(function (userData) {
            if (typeof that.data.art != 'undefined') {
                that.data.art.is_admin = userData.is_admin
                that.setData({
                    art: that.data.art
                })
            }
        })
    }
})