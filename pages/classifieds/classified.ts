// Converted from JS to TS
// TODO: Add proper TypeScript types

// pages/classifieds/classified.js
const user = require('../../services/userService')
import { normalizeMediaUrl } from '../../utils/media'
let classifiedService = require('../../services/classifiedService.js')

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
        const that = this
        if (that.data.classified.owner) {
            wx.getSetting({
                withSubscriptions: true,
                success(res) {
                    if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[getApp<IAppOption>().globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[getApp<IAppOption>().globalData.subscription['message']] == 'reject')) {
                        that.setData({
                            showNoNotification: true
                        })
                    } else {
                        that.setData({
                            showNoNotification: false
                        })
                    }
                    if (typeof res.subscriptionsSetting[getApp<IAppOption>().globalData.subscription['comment_received']] == 'undefined') {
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
    copyMail() {
        wx.setClipboardData({
            data: this.data.classified.jr_emailci,
        })
        wx.showToast({
            title: 'Copy email into clipboard.',
            icon: 'success',
            duration: 2000
        })
    },
    copyWechat() {
        wx.setClipboardData({
            data: this.data.classified.jr_wechatci,
        })
        getApp<IAppOption>().ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    openUrl() {
        wx.setClipboardData({
            data: this.data.classified.jr_web,
        })
        getApp<IAppOption>().ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    makecall() {
        wx.makePhoneCall({
            phoneNumber: this.data.classified.jr_telephoneinf
        })
    },
    delete() {
        const that = this
        getApp<IAppOption>().showModal({
            title: "MODAL_CONFIRM",
            content: "MODAL_DELETE_CONTENT",
            showCancel: true,
            cancelText: "MODAL_NO",
            confirmText: "MODAL_YES",
            success(res) {
                classifiedService.deleteClassified(that.data.classified.id, () => {
                    getApp<IAppOption>().ln("MODAL_SUCCESS", str => {
                        wx.showToast({
                            title: str,
                            icon: 'success',
                            image: '',
                            duration: 2000,
                            mask: true,
                            success(res) {
                                wx.reLaunch({
                                    url: '/pages/index/index',
                                })
                            },
                        })
                    })
                })
            },
        })
    },
    getClassified(id) {
        const that = this
        classifiedService.getClassified(id, classified => {
            // Normalize userOwner: if the API returns an anonymous user object, prefer the contact name from the classified
            if (classified && typeof classified.userOwner === 'object') {
                try {
                    let owner = classified.userOwner || {};
                    // If owner uid is 0 or name is 'Anonymous' (legacy), use the classified contact name or alias
                    if ((typeof owner.uid === 'undefined' || owner.uid === 0) && (classified.name || classified.jr_name || classified.created_by_alias)) {
                        owner.name = owner.name && owner.name !== 'Anonymous' ? owner.name : (classified.name || classified.jr_name || classified.created_by_alias);
                    }
                    // Ensure there is an avatar (fallback)
                    // Ensure owner.userImg is normalized and falls back to anonymous
                    owner.userImg = normalizeMediaUrl(owner.userImg);
                    classified.userOwner = owner;
                } catch (e) {
                    // keep original if anything goes wrong
                    console.error('Error normalizing userOwner', e);
                }
            }

            try {
                if (classified && classified.introtext) {
                    classified.introtext = require('../../services/richTextService').makeImagesResponsive(classified.introtext)
                }
            } catch (e) {
                console.error('richText sanitize failed', e)
            }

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

            //GO TO COMMENT POSITION AFTER SHARE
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
    showPicture(e) {
        let index = e.currentTarget.dataset.index

        let medias = [];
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
    goWechatDesc() {
        const url = encodeURIComponent(this.data.classified.readmoreWechat)
        getApp<IAppOption>().navigate2({
            url: '../page/iframe?url=' + url
        })
    },
    manage() {
        const that = this
        that.setData({
            showManageModal: true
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
                    url: 'classifieds/' + that.data.classified.id + '/like',
                    method: 'POST',
                    success() {
                        const tmp = that.data.classified;
                        tmp.like = !(tmp.like)
                        that.setData({
                            classified: tmp
                        })

                        getApp<IAppOption>().ln("MODAL_SUCCESS", str => {
                            wx.showToast({
                                title: str,
                                duration: 2000,
                                mask: true,
                            })
                        })
                    },
                    complete() {
                        getApp<IAppOption>().loading(false)
                    },
                })
            }
        })
    },
    moderations(e) {
        const that = this
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'listing/changeState/?id=' + that.data.classified.id + '&state=' + e.currentTarget.dataset.state,
            success(res) {
                that.getClassified(that.data.classified.id)
                getApp<IAppOption>().loading(false)
            }
        })
    },
    collapse() {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            let h = restRect[0].height
            if (h > 400) {
                that.setData({
                    collapse: 'collapse'
                })
            }
        })
    },
    uncollapse() {
        const that = this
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
        getApp<IAppOption>().navigate2({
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
                getApp<IAppOption>().navigate2({
                    url: '/subpackage/messages/message?uid=' + this.data.classified.swap.match.user.id,
                })
                break;

            default:
                break;
        }
    },
    valideCharity(e) {
        const that = this
        let id = that.data.classified.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                that.getClassified(id)
            }
        })
    },
    share() {
        let cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        const that = this
        classifiedService.publish(that.data.classified.id, () => {
            that.getClassified(that.data.classified.id)
        })
    },
    onLoad(options) {
        console.log('id:::', options.id)

        getApp<IAppOption>().onLoad()

        const that = this
        that.setData({
            urlApi: getApp<IAppOption>().globalData.urlApi
        })

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: options.cardId
            })
        }

        user.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: getApp<IAppOption>().globalData.CustomBar
            })
            that.getClassified(options.id)
        })
    },
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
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