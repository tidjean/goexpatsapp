// pages/articles/article.js
var user = require('../../services/user.js')
var articleService = require('../../services/articleService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        article: {},
        collapse: '',
        shareCard: null
    },
    delete: function () {
        var that = this
        app.showModal({
            title: 'MODAL_CONFIRM',
            content: 'MODAL_DELETE_CONTENT',
            showCancel: true,
            cancelText: 'MODAL_NO',
            confirmText: 'MODAL_YES',
            success: function (res) {
                if (res.confirm) {
                    app.callApi({
                        url: 'object=content&action=remove&id=' + that.data.article.id,
                        success: function () {
                            app.ln('MODAL_SUCCESS', title => {
                                wx.showToast({
                                    title: title,
                                    icon: 'success',
                                    image: '',
                                    duration: 2000,
                                    mask: true,
                                    success: function () {
                                        wx.reLaunch({
                                            url: '/pages/index/index',
                                        })
                                    },
                                })
                            })
                        },
                    })
                }
            }
        })
    },
    getarticle: function (id, code) {
        var that = this
        app.callApi({
            url: 'object=article&action=get&id=' + id,
            success: function (res) {
                res.data.obj.id = id
                that.setData({
                    article: res.data.obj,
                })
                that.collapse()
                app.loading(false)

                if (res.data.obj.reference != '') {
                    articleService.generateQrcode(that.data.article.id, res => {
                        that.setData({
                            qrcode: res.url
                        })
                        // console.log(res)
                        // wx.previewImage({
                        //   urls: [res.url],
                        //   showmenu: true,
                        // })
                    })
                }
                let i = 0

                function numDH() {
                    if (i < 200) {
                        setTimeout(function () {
                            if (that.data.article.hits >= i) {
                                that.setData({
                                    visiteTotal: i,
                                })
                            }
                            if (that.data.article.reviews.length >= i) {
                                that.setData({
                                    reviewsL: i
                                })
                            }

                            i++
                            numDH()
                        }, 10)
                    } else {
                        that.setData({
                            visiteTotal: that.data.article.hits,
                            reviewsL: that.data.article.comments.length
                        })
                    }
                }

                that.getReview(() => {
                    setTimeout(() => {
                        numDH()
                        if (that.data.cardId > 0) {
                            var q = wx.createSelectorQuery()
                            q.select('#reviewid-' + that.data.cardId).boundingClientRect()
                            q.exec((restRect) => {
                                wx.pageScrollTo({
                                    scrollTop: restRect[0].top,
                                    duration: 0,
                                })
                            })
                        }
                    }, 500);
                })
            }
        })
    },
    showPicture: function (e) {
        var index = e.currentTarget.dataset.index
        var medias = [];
        this.data.article.medias.forEach(function (e, i) {
            medias.push({
                url: e.src,
                type: e.type == 'photo' ? 'image' : 'video',
            })
        })
        wx.previewMedia({
            sources: medias,
            current: index
        })
    },
    goWechatDesc: function () {
        var url = encodeURIComponent(this.data.article.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url + '&title=' + this.data.article.title
        })
    },
    manage() {
        var that = this
        that.setData({
            showManageModal: true
        })
    },
    goreviews() {
        var q = wx.createSelectorQuery()
        q.select('#reviews').boundingClientRect()
        q.exec((restRect) => {

            wx.pageScrollTo({
                scrollTop: restRect[0].top,
                duration: 0,
            })
        })
    },
    like() {
        var that = this
        user.getUser(function (userData) {
            if (userData.uid < 2) {
                that.setData({
                    login: true
                })
            } else {
                app.loading()
                app.callApi({
                    url: 'object=article&action=like&id=' + that.data.article.id,
                    success: function (res) {
                        var tmp = that.data.article;
                        tmp.like = !(tmp.like)
                        that.setData({
                            article: tmp
                        })

                        wx.showToast({
                            title: 'Success',
                            duration: 2000,
                            mask: true,
                        })
                    },
                    complete: function (res) {
                        app.loading(false)
                    },
                })
            }
        })

    },

    collapse() {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (restRect != null) {
                var h = restRect[0].height
                if (h > 800) {
                    that.setData({
                        collapse: 'collapse'
                    })
                }
            }
        })
    },

    uncollapse() {
        var that = this
        that.setData({
            collapse: ''
        })
    },
    share() {
        var cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        var that = this
        articleService.publish(that.data.article.id, () => {
            that.getarticle(that.data.article.id)
        })
    },
    getReview(fnExec = () => {}) {
        var that = this
        articleService.getReviews(that.data.article.id, r => {
            that.data.article = {
                ...that.data.article,
                ...r
            }
            that.setData({
                article: that.data.article
            })
            fnExec()
        })
        that.collapse()
    },
    onLoad: function (options) {
        var that = this

        app.onLoad()

        app.loading()
        console.log('id:::', options.id)

        user.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getarticle(options.id)
        })
    },
    onPageScroll(e) {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('.sticky').boundingClientRect()
        q.exec((restRect) => {
            that.setData({
                sticky: (restRect[0].top <= 0) ? true : false
            })

            if (restRect[0].top <= 0) {
                //sticky
                var q = wx.createSelectorQuery()
                q.select('.stickyDiv').boundingClientRect()
                q.exec((restRect) => {
                    that.setData({
                        stickyHeight: restRect[0].height
                    })
                })
            }
        })
    },
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        var that = this
        var path = app.getPath()
        var title = that.data.article.title
        var imageUrl = that.data.article.medias[0].src
        console.log(title, that.data.shareCard)
        if (that.data.shareCard != null) {
            path = that.data.shareCard.path
            title = that.data.shareCard.title
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: null
        })

        //log the share
        app.logShare(path, 0)

        return {
            title,
            path,
            imageUrl
        }
    },
    onShareTimeline: function () {
        var path = app.getPath()
        //log the share
        app.logShare(path, 1)

        return {
            path,
            title: this.data.article.title,
            imageUrl: this.data.article.medias[0],
            success: function (res) {},
            fail: function (res) {}
        }
    }
})