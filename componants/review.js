// componants/review.js
var user = require('../services/user.js');
var app = getApp();

Component({
        /**
         * Component properties
         */
        properties: {
                art: Object,
                comment: Boolean,
                click: Boolean
        },

        /**
         * Component initial data
         */
        data: {
                art: {},
                comment: false,
                click: false
        },

        /**
         * Component methods
         */
        methods: {
                showPicuresF: function(e) {
                        var index = e.currentTarget.dataset.index
                        var urls = []
                        this.data.art.pictures.forEach(function(e, i) {
                                // http simple, not https
                                urls.push(e)
                        });
                        wx.previewImage({
                                current: urls[index], // 当前显示图片的http链接
                                urls: urls // 需要预览的图片http链接列表 
                        })
                },
                click: function() {
                        if (this.data.click) {
                                var url = '';
                                switch (this.data.art.typeListing) {
                                        case 'place':
                                                url = '/pages/places/place?id=' + this.data.art.idListing
                                                break;
                                        case 'event':
                                                url = '/pages/events/event?id=' + this.data.art.idListing
                                                break;
                                        case 'classified':
                                                url = '/pages/classifieds/classified?id=' + this.data.art.idListing
                                                break;
                                        default:
                                                url = '/pages/page/go?id=' + this.data.art.idListing
                                                break;
                                }
                                wx.navigateTo({
                                        url: url,
                                })
                        }
                },
                gallery() {
                        var that = this;
                        wx.navigateTo({
                                url: '/pages/gallery/gallery?id=' + this.data.art.idListing + '&rid=' + that.data.art.id,
                        })
                },
                edit() {
                        var that = this;
                        wx.navigateTo({
                                url: '/pages/places/review_post?review=1&rid=' + that.data.art.id,
                        })
                },

                delete() {
                        var that = this
                        wx.showModal({
                                title: 'Delete?',
                                content: 'Are you sure?',
                                showCancel: true,
                                cancelText: 'No',
                                confirmText: 'Yes',
                                confirmColor: '',
                                success: function(res) {
                                        if (res.confirm) {
                                                app.loading();

                                                app.callApi({
                                                        url: 'object=review&action=delete&id=' + that.data.art.id,
                                                        success: function(res) {
                                                                var pages = getCurrentPages();
                                                                var page = pages[pages.length - 1];
                                                                var red = "/" + page.route + "?id=" + page.options.id;

                                                                wx.redirectTo({
                                                                        url: red,
                                                                })
                                                        },
                                                })
                                        }
                                },
                                fail: function(res) {},
                                complete: function(res) {
                                        app.loading(false);
                                },
                        })
                },
                validate() {
                        var that = this
                        app.loading()
                        app.callApi({
                                url: 'object=review&action=validate&id=' + that.data.art.id,
                                success: function(res) {
                                        var pages = getCurrentPages();
                                        var page = pages[pages.length - 1];
                                        var red = "/" + page.route + "?id=" + page.options.id;

                                        wx.redirectTo({
                                                url: red,
                                        })
                                },
                        })
                }
        },
        ready: function() {
                var that = this
                user.getUser(function(userData) {
                        that.data.art.is_admin = userData.is_admin
                        that.setData({
                                art: that.data.art
                        })
                })
        }
})