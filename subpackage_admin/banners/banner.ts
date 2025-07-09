// Converted from JS to TS
// TODO: Add proper TypeScript types

var galleryService = require('../galleryService')
var userService = require('../../services/userService')
var listingService = require('../../services/listingService.js')

let bannerChart

Page({

    /**
     * Page initial data
     */
    data: {
        ec: {},
        periodIndex: 0,
        showMarketing: false,
        cities: [],
        appUrl: getApp<IAppOption>().globalData.urlApi
    },

    initChart(canvas, width, height, dpr) {
        var that = this
        var m = that.data.banner.periods[that.data.periodIndex].data[that.data.currentMonth]
        bannerChart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr
        });
        canvas.setChart(bannerChart);

        var series = [{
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
                data: m.clicks.values,
            })
            series.push({
                name: 'Est Views',
                type: 'line',
                smooth: true,
                data: m.realViews.values,
            })
            series.push({
                name: 'Est Clicks',
                type: 'line',
                smooth: true,
                data: m.realClicks.values,
            })
        }

        var option = {
            title: {
                text: m.title,
            },
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: ['Views', 'Clicks']
            },
            toolbox: {
                show: true,
                feature: {
                    saveAsImage: {
                        show: true
                    }
                }
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.views.xAxis
            },
            yAxis: {
                type: 'value'
            },
            series
        };

        bannerChart.setOption(option)
        return bannerChart;
    },
    next() {
        var that = this
        var c = that.data.currentMonth
        if (c < that.data.banner.periods[that.data.periodIndex].data.length - 1) {
            c = c + 1
        } else {
            c = 0
        }

        var m = that.data.banner.periods[that.data.periodIndex].data[c]

        var series = [{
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
            series.push({
                name: 'Est Views',
                type: 'line',
                smooth: true,
                data: m.realViews.values,
            })
            series.push({
                name: 'Est Clicks',
                type: 'line',
                smooth: true,
                data: m.realClicks.values,
            })
        }

        bannerChart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.views.xAxis
            },
            series
        })
        that.setData({
            currentMonth: c,
        })
    },
    previous() {
        var that = this
        var c = that.data.currentMonth
        if (c > 0) {
            c = c - 1
        } else {
            c = that.data.banner.periods[that.data.periodIndex].data.length - 1
        }

        var m = that.data.banner.periods[that.data.periodIndex].data[c]

        var series = [{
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
            series.push({
                name: 'Est Views',
                type: 'line',
                smooth: true,
                data: m.realViews.values,
            })
            series.push({
                name: 'Est Clicks',
                type: 'line',
                smooth: true,
                data: m.realClicks.values,
            })
        }
        bannerChart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.views.xAxis
            },
            series
        })
        that.setData({
            currentMonth: c,
        })
    },
    addPicture() {
        var that = this
        getApp<IAppOption>().globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sizeType: ['original', 'compressed'],
            sourceType: ['album'],
            success(res) {
                getApp<IAppOption>().globalData.isChoosingImage = false
                var check = getApp<IAppOption>().checkImageExtension(res.tempFiles[0].tempFilePath)
                if (check) {
                    getApp<IAppOption>().loading()
                    var a: any = {}
                    a.bid = that.data.banner.id
                    a.media = res.tempFiles[0].tempFilePath
                    a.mediaType = 'image'
                    galleryService.editBanner(a, () => {
                        galleryService.getBanner(that.data.banner.id, banner => {
                            that.setData({
                                banner,
                                currentMonth: 0,
                                ec: {
                                    onInit: that.initChart
                                }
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
        var that = this
        getApp<IAppOption>().globalData.isChoosingImage = true

        wx.chooseVideo({
            compressed: false,
            sourceType: ['album'],
            success(res) {
                getApp<IAppOption>().globalData.isChoosingImage = false

                var check = getApp<IAppOption>().checkVideoExtension(res.tempFilePath)
                wx.getFileInfo({
                    filePath: res.tempFilePath,
                    success: (result) => {
                        if (result.size > 1500000) {
                            getApp<IAppOption>().modalError("BANNER_VIDEO_TOO_BIG")
                        } else {
                            if (check) {
                                getApp<IAppOption>().loading()
                                var a: any = {}
                                a.bid = that.data.banner.id
                                a.media = res.tempFilePath
                                a.mediaType = 'video'
                                galleryService.editBanner(a, () => {
                                    galleryService.getBanner(that.data.banner.id, banner => {
                                        that.setData({
                                            banner,
                                            currentMonth: 0,
                                            ec: {
                                                onInit: that.initChart
                                            }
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
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e) {
        var that = this
        var uid = e.currentTarget.dataset.val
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
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events'])
            that.setData({
                results: r
            })
        })
    },
    selectListing(e) {
        var that = this
        var item = e.currentTarget.dataset.val
        that.data.banner.link = item
        that.setData({
            banner: that.data.banner
        })
        that.confirmEdit()
        that.onClose()
    },
    change(e) {
        var that = this
        var field = e.currentTarget.dataset.name
        var value = e.detail.value
        that.data.banner[field] = value
        that.setData({
            banner: that.data.banner
        })
        that.confirmEdit()
    },
    confirmEdit() {
        var that = this
        that.data.banner.linkId = (typeof that.data.banner.link == 'undefined') ? '' : that.data.banner.link.id

        that.data.banner.pid = that.data.banner.periods[that.data.periodIndex].id
        galleryService.edit(that.data.banner, (r) => {
            galleryService.getBanner(that.data.banner.id, banner => {
                this.setData({
                    banner,
                })
            })
        })
    },

    moderation(e) {
        var that = this
        var status = e.currentTarget.dataset.status
        galleryService.moderate(that.data.banner.id, status, () => {
            galleryService.getBanner(that.data.banner.id, banner => {
                this.setData({
                    banner
                })
            })
        })
    },
    delete() {
        var that = this
        galleryService.delete(that.data.banner.id, () => {
            galleryService.getBanner(that.data.banner.id, banner => {
                this.setData({
                    banner
                })
            })
        })
    },
    definePeriod() {
        var that = this
        var defaultDate = []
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
        var that = this
        var banner = that.data.banner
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
        var that = this
        var newIndex = e.detail.value
        that.setData({
            periodIndex: newIndex,
            currentMonth: 0
        })

        var m = that.data.banner.periods[that.data.periodIndex].data[0]

        var series = [{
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

        bannerChart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.views.xAxis
            },
            series
        })
    },
    review() {
        this.setData({
            showMarketing: true
        })
    },
    starter() {
        var that = this
        var pid = that.data.banner.periods[that.data.periodIndex].id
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
        var that = this
        var pid = that.data.banner.periods[that.data.periodIndex].id
        galleryService.renew(pid, 3000, (pidNew) => {
            galleryService.buy(pidNew, () => {
                setTimeout(() => {
                    galleryService.getBanner(that.data.banner.id, banner => {
                        that.setData({
                            banner,
                            periodIndex: banner.periods.length - 1
                        })
                        var api = wx.getStorageSync('api')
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
        var that = this
        var pid = that.data.banner.periods[that.data.periodIndex].id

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
        this.data.banner.cities = e.detail.value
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

                // check the cities box
                var that = this
                var data = {
                    object: 'content',
                    action: 'getCities',
                    fnExec: res => {
                        that.setData({
                            cities: res,
                        })
                        that.data.cities.forEach((city, i) => {
                            if (banner.cities.includes(city.api) !== false) {
                                that.data.cities[i]['checked'] = true
                            }
                        });
                        that.setData({
                            cities: res,
                        })
                    }
                }
                getApp<IAppOption>().apiCall(data)

                that.setData({
                    isAdmin: userData.isAdmin,
                    nationnal: that.data.nationnal,
                    banner,
                    periodIndex: banner.periods.length - 1,
                    currentMonth: 0,
                    cities: that.data.cities,
                    ec: {
                        onInit: that.initChart
                    }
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