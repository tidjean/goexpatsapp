// Converted from JS to TS
// TODO: Add proper TypeScript types

var galleryService = require('../../subpackage_admin/galleryService')
var userService = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {
        form: true,
        marketing: getApp<IAppOption>().globalData.marketing,
        type: '',
        id: 0,
        notification: false,
        showLoading: false,
        display_date: false,
        showModalContent: false,
        itemsCalendar: {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
            skip: true
        },
    },
    notif() {
        var tmplIds = []

        switch (this.data.type) {
            case "review":
                tmplIds = [
                    getApp<IAppOption>().globalData.subscription['accept_comment'],
                    getApp<IAppOption>().globalData.subscription['reject_comment'],
                    getApp<IAppOption>().globalData.subscription['message']
                ]
                break;
            case "sell":
                tmplIds = [getApp<IAppOption>().globalData.subscription['accept'],
                getApp<IAppOption>().globalData.subscription['message'],
                getApp<IAppOption>().globalData.subscription['charity_sold']
                ]
                break
            default:
                tmplIds = [
                    getApp<IAppOption>().globalData.subscription['accept'],
                    getApp<IAppOption>().globalData.subscription['comment_received'],
                    getApp<IAppOption>().globalData.subscription['message']
                ]
                break;
        }

        wx.requestSubscribeMessage({
            tmplIds,
        })

        this.setData({
            notification: false
        })
    },
    addBanner() {
        getApp<IAppOption>().navigate2({
            url: "/subpackage_admin/banners/newAd?lid=" + this.data.id
        })
    },
    onClose() {
        this.setData({
            display_date: false
        })
    },
    classifiedRadioChange(e) {
        var value = e.detail.value
        this.setData({
            day7: value
        })
    },
    selectDay() {
        this.onClose()
        this.prepaid(this.data.day7)
    },
    openCalendar() {
        var that = this
        var now = new Date()
        var minDate = now.setDate(now.getDate() - 1)
        that.setData({
            display_date: false
        })
        var cal = {
            monthNames: that.data.itemsCalendar.options.monthNames,
            monthNamesShort: that.data.itemsCalendar.options.monthNamesShort,
            dayNames: that.data.itemsCalendar.options.dayNames,
            dayNamesShort: that.data.itemsCalendar.options.dayNamesShort,
            minDate,
            closeOnSelect: false,
            onDayClick: (year, month, day) => {
                getApp<IAppOption>().loading()
                month = month + 1
                if (month < 10) {
                    month = '0' + month
                }
                that.prepaid(year + "-" + month + "-" + day)
            }
        }
        $wuxCalendar().open(cal)
    },
    prepaid(date) {
        var that = this

        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            "url": "Listing/checkDateMoment/?date=" + date + "&lid=" + that.data.id,
            success(resPrepaid) {
                getApp<IAppOption>().loading(false)
                if (resPrepaid.data.success) {
                    getApp<IAppOption>().loading(false)
                    getApp<IAppOption>().showModal({
                        confirmText: 'MODAL_OK',
                        showCancel: false,
                        content: 'MARKETING_MODAL2_CONTENT',
                        placeholderText: 'placeholderText',
                        title: 'MARKETING_MODAL2_TITLE',
                        success: () => {
                            resPrepaid.data.obj.prepaid = JSON.parse(resPrepaid.data.obj.prepaid)
                            wx.requestPayment({
                                timeStamp: resPrepaid.data.obj.prepaid.timeStamp,
                                nonceStr: resPrepaid.data.obj.prepaid.nonceStr,
                                package: resPrepaid.data.obj.prepaid.package,
                                signType: 'MD5',
                                paySign: resPrepaid.data.obj.prepaid.paySign,
                                success() {
                                    getApp<IAppOption>().showModal({
                                        confirmColor: 'confirmColor',
                                        confirmText: 'MODAL_OK',
                                        content: 'MARKETING_THX_BUYING_MOMENT',
                                        showCancel: false,
                                        title: 'title',
                                        success: () => {
                                            getApp<IAppOption>().navigate2({
                                                url: '/subpackage_admin/addListing/marketing?id='.that.data.id
                                            })
                                        },
                                    })
                                }
                            })
                        }
                    })
                } else {
                    getApp<IAppOption>().modalError(resPrepaid.data.message)
                }
            }
        })
    },
    starter() {
        var that = this
        var gallery = {
            uid: that.data.user.uid,
            special: false,
            linkId: that.data.id,
            nb_views: 0,
            package: 1000
        }
        galleryService.initAdd(gallery, (r) => {
            if (!that.data.isAdmin) {
                galleryService.buy(r.pid, () => {
                    wx.reLaunch({
                        url: '/subpackage_admin/banners/banner?id=' + r.aid
                    })
                })
            } else {
                wx.reLaunch({
                    url: '/subpackage_admin/banners/banner?id=' + r.aid
                })
            }
        })
    },
    pro() {
        var api = wx.getStorageSync('api')
        var that = this
        var gallery = {
            uid: that.data.user.uid,
            special: false,
            linkId: that.data.id,
            nb_views: 0,
            package: 3000
        }

        galleryService.initAdd(gallery, (r) => {
            if (!that.data.isAdmin) {
                galleryService.buy(r.pid, () => {
                    getApp<IAppOption>().showModal({
                        confirmText: 'MODAL_OK',
                        content: 'BANNER_ADD_MIKE_TO_SEND_CONTENT',
                        placeholderText: 'placeholderText',
                        showCancel: false,
                        title: 'BANNER_MODAL_MIKE',
                        success: () => {
                            wx.previewImage({
                                urls: [getApp<IAppOption>().globalData.urlApi + 'api//dist/pictures/mike_' + api.api + '.png'],
                                success() {
                                    wx.reLaunch({
                                        url: '/subpackage_admin/banners/banner?id=' + r.aid
                                    })
                                }
                            })
                        }
                    })
                })
            } else {
                wx.reLaunch({
                    url: '/subpackage_admin/banners/banner?id=' + r.aid
                })
            }
        })
    },
    mike() {
        var api = wx.getStorageSync('api')
        wx.previewImage({
            urls: [getApp<IAppOption>().globalData.urlApi + 'api//dist/pictures/mike_' + api + '.png'],
        })
    },
    findOutMore() {
        var urlApi = getApp<IAppOption>().globalData.urlApi
        getApp<IAppOption>().navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/marketing',
        })
    },
    later() {
        var that = this
        getApp<IAppOption>().navigate2({
            url: "/pages/page/go?id=" + that.data.id
        })
    },
    selectListing(e) {
        var that = this
        var element = e.currentTarget.dataset.val
        that.setData({
            type: element.type,
            id: element.id,
            showModalContent: false
        })
    },
    goListing() {
        getApp<IAppOption>().navigate2({
            url: '/pages/page/go?id=' + this.data.id
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this

        this.setData({
            type: options.type,
            id: options.id
        })

        if (options.m == 1) {
            this.setData({
                form: false
            })
        }
        userService.getUser(userData => {
            that.setData({
                user: userData
            })

            if (typeof options.id == 'undefined') {
                userService.getContent(userData.uid, rEntries => {
                    var r = []
                    // rEntries.entries['places'].concat(rEntries.entries['events'])
                    for (var i = 0; i < rEntries.entries['places'].length; i++) {
                        rEntries.entries['places'][i].type = 'place'
                        r.push(rEntries.entries['places'][i])
                    }
                    for (var i = 0; i < rEntries.entries['events'].length; i++) {
                        rEntries.entries['events'][i].type = 'event'
                        r.push(rEntries.entries['events'][i])
                    }
                    if (r.length == 0) {
                        getApp<IAppOption>().modalError("MODAL_NO_CONTENT")
                    }
                    that.setData({
                        results: r,
                        showModalContent: true
                    })
                })
            }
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