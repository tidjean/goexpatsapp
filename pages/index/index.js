var user = require('../../services/user.js')
var app = getApp()

//index.js
var app = getApp()
Page({
    data: {
        appTitle: '',
        urlApi: app.globalData.urlApi,
        base: '',
        feed: {},
        reviews: [],
        places: [],
        events: [],
        articles: [],
        coupons: [],
        loading: true,
        page: 0,
        showAppsB: false,
        apps: app.globalData.appGoexpats,
        displayFellowOfficialAccount: false,

        //language
        ln: {
            search: 'COMMON_SEARCH',
        }
    },
    search: function (event) {
        wx.redirectTo({
            url: '/pages/search/search?q=' + event.detail.value,
        })
    },
    showApps() {
        this.setData({
            showAppsB: true
        })
    },
    gotoApp(e) {
        var api = e.currentTarget.dataset.api
        app.changeAPI(api)
    },
    onClose() {
        if (!this.data.forceApp) {
            this.setData({
                showAppsB: false,
                displayFellowOfficialAccount: false
            })
        }
    },
    getFeed() {
        var that = this
        app.callApi({
            url: 'object=feed&action=get&page=' + that.data.page,
            success: function (res) {
                that.data.feed = {
                    ...that.data.feed,
                    ...res.data.obj
                }
                that.setData({
                    feed: that.data.feed,
                    loading: false
                })
                app.loading(false)
            }
        })
    },
    cardSwiper(e) {
        this.setData({
            cardCur: e.detail.current
        })
    },
    goFellow() {
        app.navigate2({
            url: '/pages/page/iframe?url=' + app.globalData.urlApi + 'follow-us'
        })
    },
    onLoad: function (options) {
        var that = this

        if (typeof app.globalData.currentAPI == 'undefined' || app.globalData.currentAPI == 'none') {
            that.setData({
                forceApp: true,
                loading: false
            })
            that.showApps()
        }

        //if it's a scan
        if (typeof options.scene != 'undefined') {
            var scene = decodeURIComponent(options.scene)
            scene = scene.split('TT')
            if (scene[0] == 'scan') {
                wx.redirectTo({
                    url: '../tickets/scan?id=' + scene[1],
                })
            } else if (scene[0] == 'adduser') {
                wx.redirectTo({
                    url: '../tickets/addUser?id=' + scene[1],
                })
            }
        } else {
            user.getUser(function (userData) {

                var l = require("../../services/languageService.js")
                Object.entries(that.data.ln).map(item => {
                    l._t(item[1], r => {
                        var ln = that.data.ln
                        ln[item[0]] = r
                        that.setData({
                            ln
                        })
                    })
                })

                that.setData({
                    user: userData
                })

                app.callApi({
                    url: 'object=ticket&action=getFeedTicket&id=' + userData.uid,
                    success: function (res) {
                        that.setData({
                            coupons: res.data.obj
                        })

                        if (!userData.fellowOfficialAccount) {
                            var n = Date.now()
                            var d = n - 604800000
                            var d2 = wx.getStorageSync('fellowPopup') || 0
                            if (d2 < d) {
                                wx.setStorageSync('fellowPopup', n)
                                that.setData({
                                    displayFellowOfficialAccount: true
                                })
                            }
                        }
                    }
                })

                that.getFeed()

                app.callApi({
                    url: 'object=feed&action=get2',
                    success: function (res) {
                        that.setData({
                            events: res.data.obj
                        })
                        app.loading(false)
                    }
                })

                if (app.globalData.currentIndexApi >= 0) {
                    that.setData({
                        appTitle: app.globalData.appGoexpats[app.globalData.currentIndexApi].name,
                        base: app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
                        officialAccount: app.globalData.appGoexpats[app.globalData.currentIndexApi].officialAccount
                    })
                    if (app.globalData.currentAPI == 'dev') {
                        that.setData({
                            appTitle: 'Dev'
                        })
                    }
                }
            })
        }
    },
    onReady: function () {
        // user.getUnreadNotification()
    },
    onReachBottom() {
        this.setData({
            page: this.data.page + 1
        })
        this.getFeed()
    },
    /**
     * 用户点击右上角分享
     */
    shareFn() {
        var that = this
        var path = '/pages/index/index?api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        var title = app.globalData.appGoexpats[app.globalData.currentIndexApi].name + ' GoExpats'
        var imageUrl = '';

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            title = that.data.shareCard.title
            imageUrl = that.data.shareCard.image
        }
        //reset the sharing card
        that.setData({
            shareCard: null
        })

        console.log(path)
        return {
            title,
            path,
            imageUrl
        }
    },
    onShareAppMessage: function () {
        return this.shareFn()
    },
    onShareTimeline() {
        return this.shareFn()
    }
})