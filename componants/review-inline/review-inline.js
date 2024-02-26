var userService = require('../../services/userService')
var reviewService = require('../../services/reviewService.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        lid: Number,
        review: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        lid: 0,
        review: false,
        occuped: false,
        medias: [],
        user: {},
        data: {

        },
        ln: {
            review: "REVIEW_WRITE_REVIEW",
            comment: "REVIEW_WRITE_COMMENT",
            ADDLISTING_AVERAGE_PRICE: "ADDLISTING_AVERAGE_PRICE"
        }
    },

    /**
     * Component methods
     */
    methods: {
        changeText(e) {
            this.data.data.comment = e.detail.value
            this.setData({
                data: this.data.data
            })
        },
        changeTextAI(e) {
            const commentAI = e.detail.value
            this.setData({
                commentAI
            })
        },
        next1() {
            var that = this
            app.loading()
            var data = this.data.data
            data.review = this.data.review
            data.ref = {
                id: this.data.lid
            }

            userService.getUser(userData => {
                if (userData.account == 'blacklisted') {
                    userService.showMikeModal()
                } else {
                    if (typeof data.comment != 'undefined' && data.comment != '') {
                        //TODO remove the test of user when the call of api OpenAI is validated
                        if (that.data.user.isAdmin) {
                            reviewService.getReviewAI(that.data.data.comment, this.data.lid, res => {
                                that.setData({
                                    commentAI: res
                                })
                                reviewService.postReview(data, res => {
                                    data.rid = res
                                    data.id = res
                                    that.setData({
                                        showModalMedia: true,
                                        data
                                    })
                                    app.loading(false)
                                })
                            });
                        } else {
                            reviewService.postReview(data, res => {
                                data.rid = res
                                data.id = res
                                that.setData({
                                    showModalMedia: true,
                                    data
                                })
                                app.loading(false)
                            })
                        }
                    } else {
                        app.loading(false)
                        app.showModal({
                            title: "MODAL_ERROR",
                            content: "MODAL_REVIEW_EMPTY",
                            showCancel: false,
                            confirmText: "MODAL_OK",
                        })
                    }
                }
            })
        },
        next2(e) {
            app.loading()
            var data = this.data.data
            if (e.currentTarget.dataset.ai == 1) {
                data.comment = this.data.commentAI
            }
            wx.setStorageSync('medias', this.data.medias)
            reviewService.postReview(data, () => {
                this.pass()
                app.loading(false)
            })
        },
        pass() {
            this.setData({
                showModalMedia: false,
                data: {},
                medias: []
            })
            var pages = getCurrentPages()
            var page = pages[pages.length - 1]
            page.getReview()
        },
        selectMedia() {
            var that = this
            wx.chooseMedia({
                count: 9 - this.data.medias.length,
                mediaType: ['image', 'video'],
                sizeType: ['original', 'compressed'],
                sourceType: ['album', 'camera'],
                success(res) {
                    res.tempFiles.forEach(file => {
                        var media = {
                            type: res.type,
                            src: file.tempFilePath
                        }
                        that.data.medias.push(media)
                    });
                    that.setData({
                        medias: that.data.medias
                    })
                }
            })
        },
        bindchangeStars(e) {
            var that = this
            that.data.data.rating = e.detail
            that.setData({
                data: that.data.data
            })
        },
        changePrice(e) {
            var that = this
            that.data.data.average_price = e.detail.value
            that.setData({
                data: that.data.data
            })
        },
    },
    ready() {
        var that = this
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

        userService.getUser(user => {
            that.setData({
                user
            })
        })

        return new Promise((resolve, reject) => {
            let text = that.data.review ? that.data.ln.review : that.data.ln.comment
            let textArray = text.split('')
            let countText = textArray.length

            function t(index) {

                that.setData({
                    placeholder: text.slice(0, index + 1)
                })
                var time = 70 + Math.floor((Math.random() * 100) + 1)
                setTimeout(() => {
                    i++
                    if (i == countText) {
                        i = 0
                        setTimeout(() => {
                            t(0)
                        }, 1000);
                    } else {
                        t(i)
                    }
                }, time)
            }


            var i = 0
            t(i)

        });
    }
})