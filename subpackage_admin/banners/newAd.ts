const app = getApp<IAppOption>()

import * as galleryService from '../../services/galleryService';
import * as listingService from '../../services/listingService';
import * as userService from '../../services/userService';
import * as messageService from '../../services/messageService';
import * as echarts from '../../subpackage_admin/ec-canvas/echarts';

let chart: any

Page({
    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        a: {
            special: 0,
            package: 1000,
            media: '',
            mediaType: '',
            link: { id: 0, title: '' },
            linkId: 0,
            article: '',
            appid: '',
            uid: '',
            city: '',
            start: '',
            end: '',
            price: 0,
            views: 0,
            clicks: 0,
            status: 0,
            pid: 0
        },
        isAdmin: false,
        content: [],
        cities: [],
        citiesSelected: [],
        appUrl: app.globalData.urlApi,

    },
    change(e: WechatMiniprogram.Input) {
        var that = this
        var field = e.currentTarget.dataset.name
        var value = e.detail.value
        var a = <any>that.data.a
        a[field] = value
        that.setData({
            a: that.data.a
        })
    },
    specialSwitch(e: WechatMiniprogram.SwitchChange) {
        var that = this
        var value = e.detail.value
        that.data.a.special = value ? 1 : 0
        that.setData({
            a: that.data.a
        })
    },
    onConfirmCalendar(e: any) {
        var that = this
        var a = that.data.a
        const d1 = new Date(e.detail[0])
        const d2 = new Date(e.detail[1])
        const r1 = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate()
        const r2 = d2.getFullYear() + "/" + (d2.getMonth() + 1) + "/" + d2.getDate()
        a.start = r1
        a.end = r2
        that.setData({
            showCalendar: false,
            a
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
    },
    openCalendar() {
        var that = this

        that.setData({
            showCalendar: true,
            defaultDate: [new Date().getTime()]
        })
    },
    addPicture() {
        var that = this
        app.globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            sizeType: ['original', 'compressed'],
            sourceType: ['album'],
            success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
                app.globalData.isChoosingImage = false
                var check = app.checkImageExtension(res.tempFiles[0].tempFilePath)
                if (check) {
                    galleryService.previewFile(res.tempFiles[0].tempFilePath, r => {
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
    changePackage(e: WechatMiniprogram.Input) {
        this.data.a.package = parseInt(e.detail.value)
        this.setData({
            a: this.data.a
        })
    },
    ShowsearchUser() {
        this.setData({
            displayUserSearch: true
        })
    },
    searchUser(e: WechatMiniprogram.Input) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e: WechatMiniprogram.Touch) {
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
    search(e: WechatMiniprogram.Input) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events'])
            that.setData({
                results: r
            })
        })
    },
    selectListing(e: WechatMiniprogram.Touch) {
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
            showCalendar: false
        })
    },
    confirmAdd() {
        var that = this

        var message = ''
        if (typeof that.data.a.link == 'undefined' && (typeof that.data.a.article == 'undefined' || that.data.a.article == '') && (typeof that.data.a.appid == 'undefined' || that.data.a.appid == '')) {
            message = "Select a content to link your banner."
        }

        if (message != '') {
            app.modalError(message)
        } else {
            that.data.a.linkId = (typeof that.data.a.link == 'undefined') ? 0 : that.data.a.link.id

            galleryService.add(that.data.a, (r) => {
                if (!that.data.isAdmin) {
                    galleryService.buy(r.pid, () => {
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

    initChart(canvas: any, width: number, height: number, dpr: number) {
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
        messageService.sendMessage(app.globalData.support, "Hello, I would like to know more about design service for a banner", () => {
            app.navigate2({
                url: '/subpackage/messages/message?uid=' + app.globalData.support
            })
        })
    },
    checkboxCity(e: WechatMiniprogram.CheckboxGroupChange) {
        var that = this
        that.data.a.city = e.detail.value.join(', ')
        that.setData({
            a: that.data.a
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this
        app.onLoad()
        if (typeof options.lid != 'undefined') {
            listingService.get(parseInt(options.lid), listing => {
                that.data.a.link = listing
                that.setData({
                    a: that.data.a
                })
            })
        }

        app.loading()
        var a = that.data.a
        a.package = 1000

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
            fnExec: (res: any) => {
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