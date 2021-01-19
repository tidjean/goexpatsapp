import {
    $wuxCalendar
} from '../../dist/index'
import * as echarts from '../../subpackage/banners/ec-canvas/echarts'

var app = getApp()
var galleryService = require('../../services/galleryService')
var listingService = require('../../services/listingService.js')
var userService = require('../../services/user.js')
let chart
let cropper = null

Page({
    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        a: {},
        isAdmin: false,
        maxnb_views: 300,
        calendar: {},
        content: [],
        itemsCalendar: {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
            valueTime: '',
            times: [
                ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', ],
                ['00', '15', '30', '45'],
            ],
        },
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
        console.log('pppp', that.data.a)
        that.setData({
            a: that.data.a
        })
    },
    openCalendar: function (e) {
        var that = this
        var field = e.currentTarget.dataset.field

        const now = new Date()
        var minDate = now.getTime()

        switch (field) {
            case 'start':
                const now = new Date()
                var minDate = now.getTime()
                break;
            case 'end':
                if (typeof that.data.calendar.start == 'undefined') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'Define the starting date first',
                        showCancel: false,
                        title: 'Oops!',
                    })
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
                    galleryService.getMaxnb_views(max => {
                        that.setData({
                            maxnb_views: max
                        })
                    })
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
        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album'],
            success(res) {
                var check = app.checkImageExtension(res.tempFilePaths[0])
                if (check) {
                    that.data.a.media = res.tempFilePaths[0]
                    that.data.a.mediaType = 'image'
                    that.setData({
                        displayCropper: true
                    })

                    cropper.fnInit({
                        imagePath: res.tempFilePaths[0],
                        debug: false,
                        outputFileType: 'jpg',
                        quality: 1,
                        aspectRatio: 2.36,
                        minBoxWidthRatio: 0.2,
                        minBoxHeightRatio: 0.2,
                        initialBoxWidthRatio: 0.6,
                        initialBoxHeightRatio: 0.6
                    });
                } else {
                    wx.showModal({
                        title: 'Incorrect format',
                        content: 'Please select an image (png, jpeg, jpg, gif or svg).',
                        showCancel: false,
                        confirmText: 'Ok',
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
        wx.chooseVideo({
            compressed: false,
            sourceType: ['album'],
            success(res) {
                console.log(res)
                var check = app.checkVideoExtension(res.tempFilePath)
                if (check) {
                    that.data.a.media = res.tempFilePath
                    that.data.a.mediaType = 'video'
                } else {
                    wx.showModal({
                        title: 'Incorrect format',
                        content: 'Please select an image (mp4).',
                        showCancel: false,
                        confirmText: 'Ok',
                    })
                }
                that.setData({
                    a: that.data.a
                })
            }
        })
    },
    charitynb_views(e) {
        this.data.a.nb_views = e.detail.value[0]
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
            console.log(results)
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
            console.log(results)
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
            displayCropper: false
        })
    },
    confirmAdd() {
        var that = this

        var message = ''
        if (typeof that.data.a.link == 'undefined') {
            message = "Select a content to link your banner."
        }

        if (message != '') {
            wx.showModal({
                confirmText: 'Ok',
                content: message,
                showCancel: False,
                title: 'Oops',
            })
        } else {
            that.data.a.linkId = that.data.a.link.id

            galleryService.add(that.data.a, (r) => {
                userService.getUser(userData => {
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
    validateCropper() {
        var that = this
        cropper.fnCrop({
            success: function (res) {
                that.data.a.media = res.tempFilePath
                that.setData({
                    a: that.data.a
                })
                that.onClose()
            },
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        cropper = this.selectComponent('#cropper')
        console.log('pppp', cropper)
        app.loading()
        var a = {
            nb_views: 10
        }

        that.setData({
            ec: {
                onInit: that.initChart
            }
        })
        userService.getUser(userData => {
            var isAdmin = userData.is_admin

            that.setData({
                a,
                isAdmin,
            })

            //get the content
            if (isAdmin) {
                app.loading(false)
            } else {
                userService.getContent(userData.uid, rEntries => {
                    console.log(rEntries)
                    var r = rEntries.entries['places'].concat(rEntries.entries['events'])
                    if (r.length == 0) {
                        wx.showModal({
                            confirmText: 'Ok',
                            content: 'You don\'t have any content.',
                            showCancel: false,
                            title: 'Oops',
                            success: () => {
                                wx.reLaunch({
                                    url: '/pages/index/index',
                                })
                            }
                        })
                    }
                    that.setData({
                        results: r
                    })
                })
            }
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