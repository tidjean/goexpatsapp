import {
    $wuxCalendar
} from '../../dist/index'
import * as echarts from '../../subpackage_admin/ec-canvas/echarts'

var app = getApp()
var galleryService = require('../../services/galleryService')
var listingService = require('../../services/listingService.js')
var userService = require('../../services/user.js')
let chart

Page({
    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        a: {},
        isAdmin: false,
        calendar: {},
        content: [],
        itemsCalendar: {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
        },
        cities: [],
        citiesSelected: [],
        appUrl : app.globalData.urlApi
    },
    change(e) {
        var that = this
        var field = e.currentTarget.dataset.name
        var value = e.detail.value
        that.data.a[field] = value
        that.setData({
            a: that.data.a
        })
    },
    specialSwitch(e) {
        var that = this
        var value = e.detail.value
        that.data.a.special = value ? 1 : 0
        that.setData({
            a: that.data.a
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
                    app.modalError("MODAL_DEFINE_START_DATE")
                    return
                }
                var d = new Date(that.data.a.start)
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
                var a = that.data.a
                a[field] = displayValues[0];
                that.data.calendar[field] = values
                wx.setStorageSync('dataBanner', a)
                that.setData({
                    a,
                    calendar: that.data.calendar
                })
                if (typeof a.start != 'undefined' && typeof a.end != 'undefined') {
                    // galleryService.getMaxnb_views(max => {
                    //     that.setData({
                    //         maxnb_views: max
                    //     })
                    // })

                    galleryService.getDisponibilities(a.start, a.end, dispo => {
                        chart.setOption({
                            xAxis: {
                                type: 'category',
                                boundaryGap: false,
                                data: dispo.xAxis
                            },
                            series: [{
                                name: 'NB views',
                                type: 'line',
                                smooth: true,
                                data: dispo.values
                            }]
                        })
                    })
                }
            }
        }

        $wuxCalendar().open(cal)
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
                    galleryService.previewFile(res.tempFilePaths[0], r => {
                        that.data.a.media = r.path
                        that.data.a.mediaType = 'image'
                        that.setData({
                            a: that.data.a
                        })
                    })
                    that.onClose()
                } else {
                    wx.showModal({
                        title: 'Incorrect format',
                        content: 'Please select an image (png, jpeg, jpg, gif or svg).',
                        showCancel: false,
                        confirmText: "OK",
                    })
                }
                that.setData({
                    a: that.data.a
                })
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
                if (check) {
                    galleryService.previewFile(res.tempFilePath, r => {
                        that.data.a.media = r.path
                        that.data.a.mediaType = 'video'
                        that.setData({
                            a: that.data.a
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
        })
    },
    changePackage(e) {
        this.data.a.package = e.detail.value[0]
        this.setData({
            a: this.data.a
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
        that.data.a.uid = uid
        that.setData({
            a: that.data.a
        })
        that.onClose()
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
        that.data.a.link = item
        that.setData({
            a: that.data.a
        })
        that.onClose()
    },
    onClose() {
        this.setData({
            displayContent: false,
            displayUserSearch: false,
        })
    },
    confirmAdd() {
        var that = this

        var message = ''
        if (typeof that.data.a.link == 'undefined' && (typeof that.data.a.article == 'undefined' || that.data.a.article == '') &&(typeof that.data.a.appid == 'undefined' || that.data.a.appid == '')) {
            message = "Select a content to link your banner."
        }

        if (message != '') {
            app.modalError(message)
        } else {
            that.data.a.linkId = (typeof that.data.a.link == 'undefined') ? '' : that.data.a.link.id

            galleryService.add(that.data.a, (r) => {
                if (!that.data.isAdmin) {
                    galleryService.buy(r.pid, r2 => {
                        wx.reLaunch({
                            url: '/pages/index/index',
                        })
                    })
                } else {
                    wx.reLaunch({
                        url: '/pages/index/index',
                    })
                }
            })
        }
    },

    initChart(canvas, width, height, dpr) {
        chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // new
        });
        canvas.setChart(chart);

        var option = {
            title: {
                text: 'Views available',
                left: 'center'
            },
            color: ["#37A2DA"],
            grid: {
                containLabel: true
            },
            tooltip: {
                show: true,
                trigger: 'axis'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: [1, 1, 1]
            },
            yAxis: {
                x: 'center',
                type: 'value',
                splitLine: {
                    lineStyle: {
                        type: 'dashed'
                    }
                }
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: [1, 2, 1]
            }]
        };

        chart.setOption(option)
        return chart;
    },
    hireDesigner() {
        var messageService = require('../../services/messageService.js')
        messageService.sendMessage(app.globalData.support, "Hello, I would like to know more about design service for a banner", () => {
            app.navigate2({
                url: '/subpackage/messages/message?uid=' + app.globalData.support
            })
        })
    },
    checkboxCity(e) {
        var that = this
        that.data.a.city = e.detail.value.join(', ')
        that.setData({
            a: that.data.a
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        if (typeof options.lid != 'undefined') {
            listingService.get(options.lid, listing => {
                that.data.a.link = listing
                that.setData({
                    a: that.data.a
                })
            })
        }

        app.loading()
        var a = {
            package: 100
        }

        that.setData({
            ec: {
                onInit: that.initChart
            }
        })
        userService.getUser(userData => {
            var isAdmin = userData.isAdmin

            that.setData({
                a,
                isAdmin,
            })

            //get the content
            if (isAdmin) {
                app.loading(false)
            } else {
                userService.getContent(userData.uid, rEntries => {
                    var r = rEntries.entries['places'].concat(rEntries.entries['events'])
                    if (r.length == 0) {
                        app.modalError("MODAL_NO_CONTENT")
                    }
                    that.setData({
                        results: r
                    })
                })
            }
        })

        var that = this
        var data = {
            object: 'content',
            action: 'getCities',
            fnExec: res => {
                that.setData({
                    cities: res,
                })
            }
        }
        app.apiCall(data)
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