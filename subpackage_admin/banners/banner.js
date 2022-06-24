var galleryService = require('../../services/galleryService')
var userService = require('../../services/user.js')
var listingService = require('../../services/listingService.js')
import {
    $wuxCalendar
} from '../../dist/index'
import * as echarts from '../ec-canvas/echarts'

var app = getApp()

let chart

Page({

    /**
     * Page initial data
     */
    data: {
        ec: {},
        periodIndex: 0,
        calendar: {},
        showMarketing: false,
        itemsCalendar: {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
            valueTime: ''
        },
        cities: [],
        appUrl : app.globalData.urlApi
    },

    initChart(canvas, width, height, dpr) {
        var that = this
        var m = that.data.banner.periods[that.data.periodIndex].data[that.data.currentMonth]
        chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr
        });
        canvas.setChart(chart);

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

        chart.setOption(option)
        return chart;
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

        chart.setOption({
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
        chart.setOption({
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
        app.globalData.isChoosingImage = true
        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album'],
            success(res) {
                app.globalData.isChoosingImage = false
                var check = app.checkImageExtension(res.tempFilePaths[0])
                if (check) {
                    app.loading()
                    var a = {}
                    a.bid = that.data.banner.id
                    a.media = res.tempFilePaths[0]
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
                            app.loading(false)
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
        app.globalData.isChoosingImage = true

        wx.chooseVideo({
            compressed: false,
            sourceType: ['album'],
            success(res) {
                app.globalData.isChoosingImage = false

                var check = app.checkVideoExtension(res.tempFilePath)
                wx.getFileInfo({
                    filePath: res.tempFilePath,
                    success: (result) => {
                        if (result.size > 1500000) {
                            app.modalError("BANNER_VIDEO_TOO_BIG")
                        } else {
                            if (check) {
                                app.loading()
                                var a = {}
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
                                        app.loading(false)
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
        var messageService = require('../../services/messageService.js')
        messageService.sendMessage(app.globalData.support, "Hello, I would like to know more about design service for a banner", () => {
            app.navigate2({
                url: '/subpackage/messages/message?uid=' + app.globalData.support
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
            displayModalCity: false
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
        app.showModal({
            confirmText: 'MODAL_OK',
            content: 'BANNER_SELECT_START',
            showCancel: false,
            title: 'BANNER_DATE',
            success: () => {
                that.openCalendar({
                    currentTarget: {
                        dataset: {
                            field: 'start'
                        }
                    }
                })
            },
        })
    },
    openCalendar: function (e) {
        var that = this
        var field = e.currentTarget.dataset.field

        switch (field) {
            case 'start':
                var now = new Date()
                var minDate = now.setDate(now.getDate() - 1)
                break;
            case 'end':
                if (typeof that.data.calendar.start == 'undefined') {
                    app.modalError("MODAL_DEFINE_START_END")
                    return
                }
                var d = new Date(that.data.banner.periods[that.data.periodIndex].start)
                minDate = d.setDate(d.getDate() - 1)
                break;
            default:
                break;
        }

        var cal = {
            monthNames: that.data.itemsCalendar.options.monthNames,
            monthNamesShort: that.data.itemsCalendar.options.monthNamesShort,
            dayNames: that.data.itemsCalendar.options.dayNames,
            dayNamesShort: that.data.itemsCalendar.options.dayNamesShort,
            minDate,
            value: that.data.calendar[field],
            onChange: (values, displayValues) => {
                that.data.banner.periods[that.data.periodIndex][field] = displayValues[0];
                that.data.calendar[field] = values
                that.setData({
                    banner: that.data.banner,
                    calendar: that.data.calendar
                })
                if (field == 'start') {
                    if (that.data.banner.periods[that.data.periodIndex].end == '1970-01-01') {
                        that.data.banner.periods[that.data.periodIndex].end = ''
                        that.setData({
                            banner: that.data.banner
                        })
                    }
                    app.showModal({
                        confirmText: 'MODAL_OK',
                        content: 'BANNER_SELECT_END',
                        showCancel: false,
                        title: 'BANNER_DATE',
                        success: () => {
                            that.openCalendar({
                                currentTarget: {
                                    dataset: {
                                        field: 'end'
                                    }
                                }
                            })
                        },
                    })
                } else {
                    //save the period
                    var p = that.data.banner.periods[that.data.periodIndex]
                    galleryService.editPeriod(p.id, p.start, p.end)
                }
            }
        }
        $wuxCalendar().open(cal)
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

        chart.setOption({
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
                        app.showModal({
                            confirmText: 'MODAL_OK',
                            content: 'BANNER_ADD_MIKE_TO_SEND_CONTENT',
                            placeholderText: 'placeholderText',
                            showCancel: false,
                            title: 'BANNER_MODAL_MIKE',
                            success: () => {
                                wx.previewImage({
                                    urls: [app.globalData.urlApi + 'api//dist/pictures/mike_' + api.api + '.png']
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
    onLoad: function (options) {
        var that = this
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
                app.apiCall(data)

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
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})