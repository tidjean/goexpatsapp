// pages/classifieds/classified.js
var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        classified: null,
        cardId: 0,
        shareCard: 0
    },
    copyTitle() {
        wx.setClipboardData({
            data: this.data.classified.title,
        })
    },
    checkNotification() {
        var that = this
        if (that.data.classified.owner) {
            wx.getSetting({
                withSubscriptions: true,
                success(res) {
                    if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
                        that.setData({
                            showNoNotification: true
                        })
                    } else {
                        that.setData({
                            showNoNotification: false
                        })
                    }
                    if (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] == 'undefined') {
                        that.setData({
                            askNotification: true
                        })
                    } else {
                        that.setData({
                            askNotification: false
                        })
                    }
                }
            })
        }
    },
    copyMail: function () {
        wx.setClipboardData({
            data: this.data.classified.jr_emailci,
        })
        wx.showToast({
            title: 'Copy email into clipboard.',
            icon: 'success',
            duration: 2000
        })
    },
    copyWechat: function () {
        wx.setClipboardData({
            data: this.data.classified.jr_wechatci,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    openUrl: function () {
        wx.setClipboardData({
            data: this.data.classified.jr_web,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    makecall: function () {
        wx.makePhoneCall({
            phoneNumber: this.data.classified.jr_telephoneinf
        })
    },
    delete: function () {
        var that = this
        app.showModal({
            title: "MODAL_CONFIRM",
            content: "MODAL_DELETE_CONTENT",
            showCancel: true,
            cancelText: "MODAL_NO",
            confirmText: "MODAL_YES",
            success: function (res) {
                app.callApi({
                    url: 'content/remove&id=' + that.data.classified.id,
                    success: function () {
                        app.ln("MODAL_SUCCESS", str => {
                            wx.showToast({
                                title: str,
                                icon: 'success',
                                image: '',
                                duration: 2000,
                                mask: true,
                                success: function (res) {
                                    wx.reLaunch({
                                        url: '/pages/index/index',
                                    })
                                },
                            })
                        })
                    },
                })
            },
        })
    },
    getClassified: function (id) {
        var that = this
        classifiedService.getClassified(id, classified => {
            that.setData({
                classified
            })
            if (that.data.classified.state != 1) {
                wx.hideShareMenu({})
            }
            if (typeof that.data.classified.swap == 'object' && typeof that.data.classified.swap.match == 'object' && that.data.classified.swap.match.Mstatus == 1) {
                that.setData({
                    displayMatch: true
                })
            }

            if (that.data.classified.sold == 1) {
                app.showModal({
                    confirmText: 'MODAL_OK',
                    content: 'CLASSIFIED_ITEM_ALREADY_SOLD',
                    showCancel: false,
                    title: 'CLASSIFIED_SOLD'
                })
            }

            //GO TO COMMENT POSITION AFTER SHARE
            setTimeout(() => {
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
    showPicture: function (e) {
        var index = e.currentTarget.dataset.index

        var medias = [];
        this.data.classified.medias.forEach(function (e, i) {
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
        var url = encodeURIComponent(this.data.classified.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url
        })
    },
    manage() {
        var that = this
        that.setData({
            showManageModal: true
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
                    url: 'classified/like/?id=' + that.data.classified.id,
                    success: function (res) {
                        var tmp = that.data.classified;
                        tmp.like = !(tmp.like)
                        that.setData({
                            classified: tmp
                        })

                        app.ln("MODAL_SUCCESS", str => {
                            wx.showToast({
                                title: str,
                                duration: 2000,
                                mask: true,
                            })
                        })
                    },
                    complete: function () {
                        app.loading(false)
                    },
                })
            }
        })
    },
    moderations(e) {
        var that = this
        app.loading()
        app.callApi({
            url: 'listing/changeState/?id=' + that.data.classified.id + '&state=' + e.currentTarget.dataset.state,
            success: function (res) {
                that.getClassified(that.data.classified.id)
                app.loading(false)
            }
        })
    },
    collapse() {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            var h = restRect[0].height
            if (h > 400) {
                that.setData({
                    collapse: 'collapse'
                })
            }
        })
    },
    uncollapse() {
        var that = this
        that.setData({
            collapse: ''
        })
    },
    buy() {
        classifiedService.buy(this.data.classified.id)
    },
    sold() {
        classifiedService.sold(this.data.classified.contentid, this.data.classified.isCharity, c => {
            this.getClassified(this.data.classified.id)
        })
    },
    talk(e) {
        app.navigate2({
            url: '/subpackage/messages/message?uid=' + e.currentTarget.dataset.uid,
        })
    },
    onClose() {
        this.setData({
            displayMatch: false
        })
    },
    swapAction(e) {
        switch (e.currentTarget.dataset.action) {
            case 'decline':
                classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '-2')
                this.data.classified.swap.match.Mstatus = -2
                this.setData({
                    classified: this.data.classified,
                    displayMatch: false
                })
                break;
            case 'confirm':
                classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '2')
                this.data.classified.swap.match.Mstatus = 2
                this.setData({
                    classified: this.data.classified,
                    displayMatch: false
                })
                break;
            case 'discuss':
                app.navigate2({
                    url: '/subpackage/messages/message?uid=' + this.data.classified.swap.match.user.id,
                })
                break;

            default:
                break;
        }
    },
    valideCharity(e) {
        var that = this
        var id = that.data.classified.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                that.getClassified(id)
            }
        })
    },
    share() {
        var cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        var that = this
        classifiedService.publish(that.data.classified.id, () => {
            that.getClassified(that.data.classified.id)
        })
    },
    onLoad: function (options) {
        console.log('id:::', options.id)

        app.onLoad()

        var that = this
        that.setData({
            urlApi: app.globalData.urlApi
        })

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: options.cardId
            })
        }

        user.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getClassified(options.id)
        })
    },
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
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

    shareFn() {
        var that = this
        var title = this.data.classified.title
        var path = app.getPath()

        if (this.data.classified.jr_typeclas == 'second-hand-sales') {
            if (this.data.classified.isCharity) {
                title = "Charity sale: \"" + title + "\""
            } else {
                title = "Sale: \"" + title + "\""
            }
        }
        var imageUrl = that.data.classified.medias[0].src

        if (that.data.shareCard != '' && that.data.shareCard != null) {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: null
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        var share = this.shareFn()
        app.logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        var share = this.shareFn()
        app.logShare(share.path, 1)
        return share
    }
})