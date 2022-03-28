var user = require('../../services/user.js')
var app = getApp()

//index.js
var app = getApp()
Page({
    data: {
        appTitle: '',
        urlApi: app.globalData.urlApi,
        currentAPI: 'none',
        base: '',
        feed: [],
        reviews: [],
        places: [],
        events: [],
        articles: [],
        coupons: [],
        loading: true,
        page: 0,
        showAppsB: false,
        loadingFeed: true,
        eventLoading: true,
        askagain: false,
        apps: app.globalData.appGoexpats,
        groupsUrl: '',
        
        //language
        ln: {
            search: 'COMMON_SEARCH',
        }
    },
    search: function (event) {
        wx.redirectTo({
            url: '/subpackage/search/search?q=' + event.detail.value,
        })
    },
    showApps() {
        this.setData({
            showAppsB: true
        })
    },
    gotoApp(e) {
        var that = this
        var api = e.currentTarget.dataset.api
        var showMOdalMoving = !wx.getStorageSync('askAgain') || false
        console.log(showMOdalMoving, !wx.getStorageSync('askAgain'))
        if (typeof that.data.user.account != 'undefined'
         && that.data.user.account == 'registered' && api != that.data.user.city) {
            if (showMOdalMoving) {
                that.setData({
                    newCity: e.currentTarget.dataset.api,
                    newCityD: e.currentTarget.dataset.api.charAt(0).toUpperCase() + e.currentTarget.dataset.api.slice(1),
                    showMovingModal: true,
                    showAppsB: false
                })
            } else {
                app.changeAPI(api)
            }
        } else {
            app.changeAPI(api)
        }
    },
    yesMoving() {
        var that = this
        if (this.data.askagain) {
            wx.setStorageSync('askAgain', true)
        }

        var data = {
            id: that.data.user.uid,
            city: that.data.newCity
        }
        user.save(data, () => {
            wx.showToast({
                title: 'City changed',
                duration: 2000,
                mask: false,
            })

            var user = wx.getStorageSync('user') || null
            user.city = that.data.newCity
            user.cityDisplay = that.data.newCity.charAt(0).toUpperCase() + that.data.newCity.slice(1)
            wx.setStorageSync('user', user)

            app.loading()
            app.changeAPI(that.data.newCity)
        })
    },
    NoVisiting() {
        if (this.data.askagain) {
            wx.setStorageSync('askAgain', true)
        }
        app.changeAPI(this.data.newCity)
    },
    DontAskCity(e) {
        this.setData({
            askagain: (e.detail.value.length > 0) ? 1 : 0
        })
    },
    onClose() {
        if (!this.data.forceApp) {
            this.setData({
                showAppsB: false
            })
        }
    },
    getFeed() {
        var that = this
        that.setData({
            loadingFeed: true
        })
        app.callApi({
            url: 'object=feed&action=get&page=' + that.data.page,
            success: function (res) {
                var feed = that.data.feed.concat(res.data.obj)

                that.setData({
                    feed,
                    loading: false,
                    loadingFeed: false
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
            url: '/pages/page/iframe?url=' + app.globalData.urlApi + 'follow-us-' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        })
    },
    onLoad: function (options) {
        var that = this
        app.onLoad(options)

        if (typeof app.globalData.currentIndexApi == 'undefined' || app.globalData.currentIndexApi == 'none') {
            that.setData({
                forceApp: true,
                loading: false,
            })
            that.showApps()
        } else {
            that.setData({
                currentAPI: app.globalData.appGoexpats[app.globalData.currentIndexApi].api
            })
        }

        //if it's a scan
        if (typeof options.scene != 'undefined') {
            var scene = decodeURIComponent(options.scene)
            scene = scene.split('TT')
            var tmp = scene[1].split('--')
            var path = tmp[0]
            var api = tmp[1]
            if (scene[0] == 'scan') {
                wx.redirectTo({
                    url: '/subpackage/tickets/scan?id=' + path + '&api=' + api,
                })
            } else if (scene[0] == 'adduser') {
                wx.redirectTo({
                    url: '/subpackage/tickets/addUser?id=' + path + '&api=' + api,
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
                    user: userData,
                    loading: false
                })

                app.callApi({
                    url: 'object=feed&action=get2',
                    success: function (res) {
                        that.setData({
                            events: res.data.obj,
                            eventLoading: false,
                            loading: false
                        })
                        that.getFeed()

                        app.callApi({
                            url: 'object=ticket&action=getFeedTicket',
                            success: function (res) {
                                that.setData({
                                    coupons: res.data.obj
                                })
                            }
                        })
                    }
                })

                if (app.globalData.currentIndexApi >= 0) {
                    that.setData({
                        appTitle: app.globalData.appGoexpats[app.globalData.currentIndexApi].name,
                        base: app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
                        officialAccount: app.globalData.appGoexpats[app.globalData.currentIndexApi].officialAccount
                    })
                    if (app.globalData.appGoexpats[app.globalData.currentIndexApi].api == 'dev') {
                        that.setData({
                            appTitle: 'Dev'
                        })
                    }
                }
            })

            user.getArticlesUnread(nb => {
                that.setData({
                    nbArticle:nb
                })
            })

            that.setData({
                groupsUrl: encodeURIComponent('https://tianjin.goexpats.com/wechat-groups-' + that.data.currentAPI)
            })
        }
    },
    onReady: function () {
        // user.getUnreadNotification()
    },
    onReachBottom() {
        if (Object.keys(this.data.feed).length > 0 && this.data.loadingFeed == false) {
            this.setData({
                page: this.data.page + 1
            })
            this.getFeed()
        }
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