// Converted from JS to TS
// TODO: Add proper TypeScript types

// pages/articles/article.js
const user = require('../../services/userService')
let articleService = require('../../services/articleService.js')
const { makeImagesResponsive } = require('../../services/richTextService')
const listingService = require('../../services/listingService.js')

Page({

    /**
     * 页面的初始数据
     */
    data: {
        article: {},
        collapse: '',
        shareCard: null
    },
    copyTitle() {
        wx.setClipboardData({
            data: this.data.article.title,
        })
    },
    delete() {
        const that = this
        getApp<IAppOption>().showModal({
            title: 'MODAL_CONFIRM',
            content: 'MODAL_DELETE_CONTENT',
            showCancel: true,
            cancelText: 'MODAL_NO',
            confirmText: 'MODAL_YES',
            success(res) {
                if (res.confirm) {
                    listingService.deleteListing(that.data.article.id, () => {
                        getApp<IAppOption>().ln('MODAL_SUCCESS', title => {
                            wx.showToast({
                                title: title,
                                icon: 'success',
                                image: '',
                                duration: 2000,
                                mask: true,
                                success() {
                                    wx.reLaunch({
                                        url: '/pages/index/index',
                                    })
                                },
                            })
                        })
                    })
                }
            }
        })
    },
    getarticle(id, code) {
        const that = this
        getApp<IAppOption>().callApi({
            url: 'articles/' + id,
            success(res) {
                res.data.obj.id = id
                try {
                    if (res.data.obj && res.data.obj.introtext) {
                        res.data.obj.introtext = makeImagesResponsive(res.data.obj.introtext)
                    }
                } catch (e) {
                    console.error('richText sanitize failed', e)
                }

                that.setData({
                    article: res.data.obj,
                })
                that.collapse()
                getApp<IAppOption>().loading(false)

                if (res.data.obj.reference != '') {
                    articleService.generateQrcode(that.data.article.id, res => {
                        that.setData({
                            qrcode: res.url
                        })
                    })
                }

                that.getReview(() => {
                    setTimeout(() => {
                        if (that.data.cardId > 0) {
                            let q = wx.createSelectorQuery()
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
    showPicture(e) {
        let index = e.currentTarget.dataset.index
        let medias = [];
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
    goWechatDesc() {
        const url = encodeURIComponent(this.data.article.jr_wechatad)
        getApp<IAppOption>().navigate2({
            url: '../page/iframe?url=' + url + '&title=' + this.data.article.title
        })
        // articleService.addReadmoreLog(this.data.article.id, () => { getApp<IAppOption>().loading(false) })
    },
    manage() {
        const that = this
        that.setData({
            showManageModal: true
        })
    },
    goreviews() {
        let q = wx.createSelectorQuery()
        q.select('#reviews').boundingClientRect()
        q.exec((restRect) => {

            wx.pageScrollTo({
                scrollTop: restRect[0].top,
                duration: 0,
            })
        })
    },
    like() {
        const that = this
        user.getUser(function (userData) {
            if (userData.uid < 2) {
                that.setData({
                    login: true
                })
            } else {
                getApp<IAppOption>().loading()
                getApp<IAppOption>().callApi({
                    url: 'articles/' + that.data.article.id + '/like',
                    method: 'POST',
                    success() {
                        const tmp = that.data.article;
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
                    complete(res) {
                        getApp<IAppOption>().loading(false)
                    },
                })
            }
        })
    },

    collapse() {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (restRect != null && restRect.length > 0 && restRect[0]) {
                let h = restRect[0].height
                if (h > 800) {
                    that.setData({
                        collapse: 'collapse'
                    })
                }
            }
        })
    },

    uncollapse() {
        const that = this
        that.setData({
            collapse: ''
        })
        // articleService.addReadmoreLog(this.data.article.id)
    },
    share() {
        let cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        const that = this
        articleService.publish(that.data.article.id, () => {
            that.getarticle(that.data.article.id)
        })
    },
    getReview(fnExec = () => { }) {
        const that = this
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
    refresh() {
        articleService.refresh(this.data.article.id, () => {
            wx.showToast({
                title: 'success',
            })
        })
    },
    onLoad(options) {
        const that = this
        console.log('asdf')
        getApp<IAppOption>().onLoad()

        getApp<IAppOption>().loading()
        console.log('id:::', options.id)

        user.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: getApp<IAppOption>().globalData.CustomBar
            })
            that.getarticle(options.id)
        })
    },
    onPageScroll(e) {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('.sticky').boundingClientRect()
        q.exec((restRect) => {
            if (restRect[0]) {
                that.setData({
                    sticky: (restRect[0].top <= 0) ? true : false
                })

                if (restRect[0].top <= 0) {
                    //sticky
                    let q = wx.createSelectorQuery()
                    q.select('.stickyDiv').boundingClientRect()
                    q.exec((restRect) => {
                        if (restRect[0]) {
                            that.setData({
                                stickyHeight: restRect[0].height
                            })
                        }
                    })
                }
            }
        })
    },
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        return getApp<IAppOption>().share()
    },
    onShareTimeline() {
        return getApp<IAppOption>().share()
    }
})