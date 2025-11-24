// Converted from JS to TS
// TODO: Add proper TypeScript types

const galleryService = require('../galleryService')
const userService = require('../../services/userService')
const listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        periodIndex: 0,
        showMarketing: false,
        cities: [],
        appUrl: getApp<IAppOption>().globalData.urlApi
    },
    next() {
        const that = this
        let c = that.data.currentMonth
        if (c < that.data.banner.periods[that.data.periodIndex].data.length - 1) {
            c = c + 1
        } else {
            c = 0
        }
        console.log('previous c:', c)

        that.setData({
            currentMonth: c,
        })
    },
    previous() {
        const that = this
        let c = that.data.currentMonth
        if (c > 0) {
            c = c - 1
        } else {
            c = that.data.banner.periods[that.data.periodIndex].data.length - 1
        }
        console.log('previous c:', c)
        that.setData({
            currentMonth: c,
        })
    },
    addPicture() {
        const that = this
        getApp<IAppOption>().globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sizeType: ['original', 'compressed'],
            sourceType: ['album'],
            success(res) {
                getApp<IAppOption>().globalData.isChoosingImage = false
                let check = getApp<IAppOption>().checkImageExtension(res.tempFiles[0].tempFilePath)
                if (check) {
                    getApp<IAppOption>().loading()
                    let a: any = {}
                    a.bid = that.data.banner.id
                    a.media = res.tempFiles[0].tempFilePath
                    a.mediaType = 'image'
                    galleryService.editBanner(a, () => {
                        galleryService.getBanner(that.data.banner.id, banner => {
                            that.setData({
                                banner,
                                currentMonth: 0
                            })
                            getApp<IAppOption>().loading(false)
                        })
                    })
                } else {
                    wx.showModal({
                        title: 'Incorrect format',
                        content: 'Please select an image (png, jpeg, jpg, gif or svg).',
                        showCancel: false,
                        confirmText: "OK",
                    })
                }

            }
        })
    },

    addVideo() {
        const that = this
        getApp<IAppOption>().globalData.isChoosingImage = true

        wx.chooseVideo({
            compressed: false,
            sourceType: ['album'],
            success(res) {
                getApp<IAppOption>().globalData.isChoosingImage = false

                let check = getApp<IAppOption>().checkVideoExtension(res.tempFilePath)
                wx.getFileInfo({
                    filePath: res.tempFilePath,
                    success: (result) => {
                        if (result.size > 1500000) {
                            getApp<IAppOption>().modalError("BANNER_VIDEO_TOO_BIG")
                        } else {
                            if (check) {
                                getApp<IAppOption>().loading()
                                let a: any = {}
                                a.bid = that.data.banner.id
                                a.media = res.tempFilePath
                                a.mediaType = 'video'
                                galleryService.editBanner(a, () => {
                                    galleryService.getBanner(that.data.banner.id, banner => {
                                        that.setData({
                                            banner,
                                            currentMonth: 0
                                        })
                                        getApp<IAppOption>().loading(false)
                                    })
                                })
                            } else {
                                wx.showModal({
                                    title: 'Incorrect format',
                                    content: 'Please select an image (mp4).',
                                    showCancel: false,
                                    confirmText: "OK",
                                })
                            }
                        }
                    }
                })
            }
        })
    },

    hireDesigner() {
        getApp<IAppOption>().sendMessage(getApp<IAppOption>().globalData.support, "Hello, I would like to know more about design service for a banner", () => {
            getApp<IAppOption>().navigate2({
                url: '/subpackage/messages/message?uid=' + getApp<IAppOption>().globalData.support
            })
        })
    },

    ShowsearchUser() {
        this.setData({
            displayUserSearch: true
        })
    },
    searchUser(e) {
        const that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e) {
        const that = this
        let uid = e.currentTarget.dataset.val
        that.data.banner.user_id = uid
        that.setData({
            banner: that.data.banner
        })
        that.confirmEdit()
        that.onClose()
    },
    onClose() {
        this.setData({
            displayContent: false,
            displayUserSearch: false,
            displayModalCity: false,
            showCalendar: false
        })
    },
    showContent() {
        this.setData({
            displayContent: true
        })
    },
    search(e) {
        const that = this
        listingService.search(e.detail.value, results => {
            let r = results['places'].concat(results['events'])
            that.setData({
                results: r
            })
        })
    },
    selectListing(e) {
        const that = this
        let item = e.currentTarget.dataset.val
        that.data.banner.link = item
        that.setData({
            banner: that.data.banner
        })
        that.confirmEdit()
        that.onClose()
    },
    change(e) {
        const that = this
        let field = e.currentTarget.dataset.name
        let value = e.detail.value
        that.data.banner[field] = value
        that.setData({
            banner: that.data.banner
        })
        // Only call confirmEdit if banner is fully loaded with periods
        if (that.data.banner && that.data.banner.periods && that.data.banner.periods.length > 0) {
            that.confirmEdit()
        }
    },
    confirmEdit() {
        const that = this
        
        // Guard: ensure banner and periods exist
        if (!that.data.banner || !that.data.banner.periods || that.data.banner.periods.length === 0) {
            console.warn('confirmEdit: Banner not ready, skipping edit')
            return
        }
        
        that.data.banner.linkId = (that.data.banner.link && that.data.banner.link.id) ? that.data.banner.link.id : ''

        // Ensure periods array and current period exist before accessing
        if (that.data.banner.periods && that.data.banner.periods[that.data.periodIndex]) {
            that.data.banner.pid = that.data.banner.periods[that.data.periodIndex].id
            galleryService.edit(that.data.banner, (r) => {
                galleryService.getBanner(that.data.banner.id, banner => {
                    this.setData({
                        banner,
                    })
                })
            })
        } else {
            console.error('confirmEdit: Invalid period index', that.data.periodIndex)
        }
    },

    moderation(e) {
        const that = this
        let status = e.currentTarget.dataset.status
        galleryService.moderate(that.data.banner.id, status, () => {
            galleryService.getBanner(that.data.banner.id, banner => {
                this.setData({
                    banner
                })
            })
        })
    },
    delete() {
        const that = this
        galleryService.deleteBanner(that.data.banner.id, () => {
            galleryService.getBanner(that.data.banner.id, banner => {
                this.setData({
                    banner
                })
            })
        })
    },
    definePeriod() {
        const that = this
        let defaultDate = []
        const d1 = new Date(that.data.banner.periods[that.data.periodIndex].start).getTime()
        const d2 = new Date(that.data.banner.periods[that.data.periodIndex].end).getTime()
        defaultDate.push(d1)
        defaultDate.push(d2)
        that.setData({
            defaultDate,
            showCalendar: true
        })
    },
    onConfirmCalendar(e) {
        const that = this
        let banner = that.data.banner
        const d1 = new Date(e.detail[0])
        const d2 = new Date(e.detail[1])
        const r1 = d1.getFullYear() + "-" + (d1.getMonth() + 1) + "-" + d1.getDate()
        const r2 = d2.getFullYear() + "-" + (d2.getMonth() + 1) + "-" + d2.getDate()
        banner.periods[that.data.periodIndex].start = r1
        banner.periods[that.data.periodIndex].end = r2
        that.setData({
            showCalendar: false,
            banner
        })
        that.confirmEdit()
    },
    selectPeriod(e) {
        const that = this
        let newIndex = e.detail.value
        that.setData({
            periodIndex: newIndex,
            currentMonth: 0
        })

        let m = that.data.banner.periods[that.data.periodIndex].data[0]

        let series = [{
            name: 'NB views',
            type: 'line',
            smooth: true,
            data: m.views.values
        }]
        if (that.data.isAdmin) {
            series.push({
                name: 'NB clicks',
                type: 'line',
                smooth: true,
                data: m.clicks.values
            })
        }
    },
    review() {
        this.setData({
            showMarketing: true
        })
    },
    starter() {
        const that = this
        let pid = that.data.banner.periods[that.data.periodIndex].id
        galleryService.renew(pid, 1000, (pidNew) => {
            galleryService.buy(pidNew, () => {
                setTimeout(() => {
                    galleryService.getBanner(that.data.banner.id, banner => {
                        that.setData({
                            banner,
                            periodIndex: banner.periods.length - 1
                        })
                    })
                }, 1000);
            })
        })
    },
    pro() {
        const that = this
        let pid = that.data.banner.periods[that.data.periodIndex].id
        galleryService.renew(pid, 3000, (pidNew) => {
            galleryService.buy(pidNew, () => {
                setTimeout(() => {
                    galleryService.getBanner(that.data.banner.id, banner => {
                        that.setData({
                            banner,
                            periodIndex: banner.periods.length - 1
                        })
                        const api = wx.getStorageSync('api')
                        getApp<IAppOption>().showModal({
                            confirmText: 'MODAL_OK',
                            content: 'BANNER_ADD_MIKE_TO_SEND_CONTENT',
                            placeholderText: 'placeholderText',
                            showCancel: false,
                            title: 'BANNER_MODAL_MIKE',
                            success: () => {
                                wx.previewImage({
                                    urls: [getApp<IAppOption>().globalData.urlApi + 'api//dist/pictures/mike_' + api.api + '.png']
                                })
                            }
                        })
                    })
                }, 1000);
            })
        })
    },
    refund() {
        const that = this
        let pid = that.data.banner.periods[that.data.periodIndex].id

        galleryService.refund(pid, () => {
            galleryService.getBanner(that.data.banner.id, banner => {
                that.setData({
                    banner,
                })
            })
        })
    },
    openCity() {
        this.setData({
            displayModalCity: true
        })
    },
    checkboxCity(e) {
        this.data.banner.city = e.detail.value
        this.setData({
            banner: this.data.banner
        })
        galleryService.changeCities(this.data.banner.id, e.detail.value)
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        getApp<IAppOption>().onLoad()
        userService.getUser(userData => {
            galleryService.getBanner(options.id, banner => {

                // Ensure banner.city exists and normalize it to an array
                let bannerCities: string[] = []
                if (banner.city) {
                    if (typeof banner.city === 'string') {
                        bannerCities = banner.city.split(',').map(c => c.trim()).filter(Boolean)
                    } else if (Array.isArray(banner.city)) {
                        bannerCities = banner.city
                    }
                } else {
                    banner.city = []
                }

                const that = this
                let data = {
                    object: 'content',
                    action: 'getCities',
                    fnExec: res => {
                        that.data.cities = res || []
                        // mark checked cities based on bannerCities
                        that.data.cities.forEach((city, i) => {
                            that.data.cities[i]['checked'] = bannerCities.includes(city.api)
                        })
                        // update banner and cities together so UI reflects checks
                        that.setData({
                            cities: that.data.cities,
                            banner: banner,
                            isAdmin: userData.isAdmin,
                            nationnal: that.data.nationnal,
                            periodIndex: banner.periods ? banner.periods.length - 1 : 0,
                            currentMonth: 0
                        })
                    }
                }
                getApp<IAppOption>().apiCall(data)

                // initial setData for banner while cities load (cities will be updated in fnExec)
                that.setData({
                    banner,
                    isAdmin: userData.isAdmin,
                    nationnal: that.data.nationnal,
                    periodIndex: banner.periods ? banner.periods.length - 1 : 0,
                    currentMonth: 0
                })
            })
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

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