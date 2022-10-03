// componants/review.js
var userService = require('../services/user.js')
var reviewService = require('../services/reviewService')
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
        showShareMenu: false,
        card: {
            isCard: true,
            path: '',
            type: 'review'
        }
    },

    /**
     * Component methods
     */
    methods: {
        showPicture(e) {
            var that = this
            if (!that.data.index) {
                var index = e.currentTarget.dataset.index
                var medias = []

                that.data.art.medias.forEach(e => {
                    medias.push({
                        url: e.src,
                        type: e.type == 'photo' ? 'image' : 'video',
                    })
                })
                wx.previewMedia({
                    sources: medias,
                    current: index,
                    showmenu: true
                })
            } else {
                //go to the listing if we dont open the pictures
                app.navigate2({
                    url: '/pages/page/go?id=' + this.data.art.idListing,
                })
            }
        },
        click: function () {
            if (this.data.click) {
                app.navigate2({
                    url: '/pages/page/go?id=' + this.data.art.idListing,
                })
            }
        },

        openEditModal() {
            this.setData({
                showManageModal: true
            })
        },

        edit() {
            var that = this
            app.navigate2({
                url: '/subpackage_admin/addListing/addListing?review=' + that.data.art.isReview + '&rid=' + that.data.art.id,
            })
        },

        delete() {
            var that = this
            app.showModal({
                title: 'MODAL_DELETE',
                content: 'MODAL_ARE_YOU_SURE',
                showCancel: true,
                cancelText: "MODAL_NO",
                confirmText: "MODAL_YES",
                confirmColor: '',
                success: function (res) {
                    if (res.confirm) {
                        app.loading()

                        app.callApi({
                            url: 'review/delete/?id=' + that.data.art.id,
                            success: function () {
                                var pages = getCurrentPages()
                                var page = pages[pages.length - 1];
                                var red = "/" + page.route + "?id=" + page.options.id

                                if (page.route.indexOf('moderation') != -1) {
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
                complete: function () {
                    app.loading(false)
                },
            })
        },
        validate() {
            var that = this
            app.loading()
            app.callApi({
                url: 'review/validate/?id=' + that.data.art.id,
                success: function (res) {
                    var pages = getCurrentPages()
                    var page = pages[pages.length - 1];

                    if (page.route.indexOf('moderation') != -1) {
                        page.getModeration()
                    } else {
                        app.refresh()
                    }
                },
            })
        },
        share() {
            var that = this
            var path = '/pages/page/go?id=' + that.data.art.idListing + '&cardId=' + that.data.art.id + '&api=' + app.getApi()
            that.data.card.path = path
            that.data.card.title = that.data.art.user.shareName + '\'s review: ' + that.data.art.titleListing
            that.data.card.medias = that.data.art.medias
            that.setData({
                showShareMenu: true,
                card: that.data.card
            })
        },
        reply(e) {
            var that = this
            var reply = e.detail.value
            if (reply == '') {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: "MODAL_REPLY_EMPTY",
                    showCancel: false,
                    confirmText: "MODAL_OK",
                })
            } else {
                //add the reply on the app
                userService.getUser(function (userData) {
                    if (userData.account == 'blacklisted') {
                        userService.showMikeModal()
                    } else if (userData.account != 'registered') {
                        app.showModal({
                            confirmText: 'MODAL_OK',
                            content: 'LOGIN_TO_REPLY',
                            showCancel: false,
                            title: 'LOGIN_MODAL_TITLE',
                        })
                    } else {
                        //send the reply to the api
                        reviewService.reply(that.data.art.id, reply, id => {
                            that.data.art.replies.push({
                                user: userData,
                                text: 'Under moderation',
                                canDel: true,
                                id
                            })
                            that.setData({
                                art: that.data.art,
                                replyValue: ''
                            })
                        })
                    }
                })
            }
        },
        deleteReply(e) {
            var that = this
            var id = e.currentTarget.dataset.id
            var index = e.currentTarget.dataset.index

            //del from api
            reviewService.deleteReply(id, that.data.art.id)

            //del from app
            that.data.art.replies.splice(index, 1)
            that.setData({
                art: that.data.art
            })
        },
        moderationReply(e) {
            var id = e.currentTarget.dataset.id
            reviewService.moderationReply(id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        vote() {
            this.data.art.voted = this.data.art.voted == 1 ? 0 : 1
            reviewService.vote(this.data.art.id, this.data.art.voted, res => {
                console.log(res)
                if (res) {
                    if (this.data.art.voted) {
                        this.data.art.votes++
                    } else {
                        this.data.art.votes--
                    }
                    this.setData({
                        art: this.data.art
                    })
                }
            })
        }
    },

    ready: function () {
        var that = this
        userService.getUser(function (userData) {
            if (typeof that.data.art != 'undefined') {
                that.data.art.isAdmin = userData.isAdmin
                that.setData({
                    art: that.data.art
                })
            }
        })
    }
})