var galleryService = require('../../services/galleryService')
var userService = require('../../services/user.js')
var listingService = require('../../services/listingService.js')

var app = getApp()

import * as echarts from '../../subpackage/banners/ec-canvas/echarts'

let chart
Page({

    /**
     * Page initial data
     */
    data: {
        ec: {}
    },

    initChart(canvas, width, height, dpr) {
        var that = this
        var m = that.data.banner.data[that.data.currentMonth]

        chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // new
        });
        canvas.setChart(chart);

        var option = {
            title: {
                text: m.title,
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
                data: m.xAxis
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
                data: m.values
            }]
        };

        chart.setOption(option)
        return chart;
    },
    next() {
        var that = this
        var c = that.data.currentMonth
        if (c < that.data.banner.data.length - 1) {
            c = c + 1
        } else {
            c = 0
        }

        var m = that.data.banner.data[c]

        chart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxis
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: m.values
            }]
        })
        that.setData({
            currentMonth: c,
        })
    },
    previous() {
        var that = this
        var c = that.data.currentMonth
        console.log(c)
        if (c > 0) {
            c = c - 1
        } else {
            c = that.data.banner.data.length - 1
        }
        console.log(c)

        var m = that.data.banner.data[c]

        chart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxix
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: m.values
            }]
        })
        that.setData({
            currentMonth: c,
        })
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
        wx.chooseVideo({
            compressed: false,
            sourceType: ['album'],
            success(res) {
                var check = app.checkVideoExtension(res.tempFilePath)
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
        })
    },

    hireDesigner() {
        var messageService = require('../../services/messageService.js')
        messageService.sendMessage(app.globalData.support, "Hello, I would like to know more about design service for a banner", () => {
            app.navigate2({
                url: '/pages/messages/message?uid=' + app.globalData.support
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
        console.log(uid)
        that.data.banner.user_id = uid
        that.setData({
            banner: that.data.banner
        })
        that.onClose()
    },
    onClose() {
        this.setData({
            displayContent: false,
            displayUserSearch: false,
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
        that.data.banner.link = item
        that.setData({
            banner: that.data.banner
        })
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
    },
    confirmEdit() {
        var that = this
        that.data.banner.linkId = (typeof that.data.banner.link == 'undefined') ? '' : that.data.banner.link.id

        galleryService.edit(that.data.banner, (r) => {
            if (!that.data.isAdmin) {
                galleryService.getBanner(options.id, banner => {
                    this.setData({
                        banner,
                    })
                })
            } else {
                galleryService.getBanner(that.data.banner.id, banner => {
                    this.setData({
                        banner,
                    })
                })
            }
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
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        userService.getUser(userData => {
            galleryService.getBanner(options.id, banner => {
                this.setData({
                    isAdmin: userData.isAdmin,
                    banner,
                    currentMonth: 0,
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