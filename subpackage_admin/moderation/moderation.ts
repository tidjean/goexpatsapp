// Converted from JS to TS
// TODO: Add proper TypeScript types

let classifiedService = require('../../services/classifiedService.js')
const listingService = require('../../services/listingService.js')
let mediaService = require('../../services/mediaService.js')
const userService = require('../../services/userService')

Page({
    /**
     * Page initial data
     */
    data: {
        version: getApp<IAppOption>().globalData.version,
        api: '',
        classifieds: [],
        articles: [],
        reviews: [],
        promos: [],
        charities: [],
        claim: [],
        media: [],
        moments: [],
        ticket: [],
        ticketsToPay: [],
        entries: {
            places: [],
            events: [],
            classifieds: [],
            articles: [],
            reviews: [],
            promos: [],
            charities: [],
            claim: [],
            media: [],
            moments: [],
            ticket: [],
            ticketsToPay: []
        }
    },
    copyClipboard(e) {
        wx.setClipboardData({
            data: e.currentTarget.dataset.infos,
        })
        getApp<IAppOption>().ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    valideCharity(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        classifiedService.validateCharity(id, res => {
            if (res.success) {
                getApp<IAppOption>().loading(true)
                that.getModeration()
            }
        })
    },
    cancelCharity(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        classifiedService.cancelCharity(id, res => {
            if (res.success) {
                getApp<IAppOption>().loading(true)
                that.getModeration()
            }
        })
    },
    cancelClaim(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 0, res => {
            that.getModeration()
        })

    },
    confirmClaim(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        listingService.moderateClaim(id, 1, res => {
            that.getModeration()
        })
    },
    deletedMedia(e) {
        const that = this
        let id = e.currentTarget.dataset.mid
        mediaService.deletedMedia(id, function () {
            that.getModeration()
        })
    },
    approved(e) {
        const that = this
        let id = e.currentTarget.dataset.mid
        mediaService.approved(id, function () {
            that.getModeration()
        })
    },
    getModeration() {
        const that = this
        listingService.getModeration(m => {
            that.setData({
                entries: m
            })
        })
    },
    searchUser(e) {
        const that = this
        userService.search(e.detail.value, results => {
            that.setData({
                users: results
            })
        })
    },
    refoundMoment(e) {
        const that = this
        let tid = e.currentTarget.dataset.tid
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'listing/refoundMoment/?tid=' + tid,
            success(res) {
                getApp<IAppOption>().loading(false)
                if (res.data.success) {
                    that.getModeration()
                } else {
                    getApp<IAppOption>().showModal({
                        title: "MODAL_ERROR",
                        content: res.data.message,
                        showCancel: false,
                        confirmText: "MODAL_OK",
                        success() {
                            that.getModeration()
                        }
                    })
                }
            }
        })
    },
    confirmMoment(e) {
        const that = this
        let id = e.currentTarget.dataset.id
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'listing/confirmMoment/?id=' + id,
            success(res) {
                getApp<IAppOption>().loading(false)
                that.getModeration()
            }
        })
    },
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        const api = wx.getStorageSync('api')
        getApp<IAppOption>().onLoad()
        this.setData({
            api: api.name
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() { },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {
        this.getModeration()
    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})