import * as userService from '../../services/userService';

let app = getApp<IAppOption>()

Page({
    data: {
        appTitle: '',
        mediasUrl: app.globalData.mediasUrl,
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
        apps: [],
        groupsUrl: '',
        promoHeight: 0,
        nbTickets: 0,
        user: <User>{},
        newCity: { api: '', name: '' },
        forceApp: false,
        shareCard: <ShareCard>{},
        showPrivacy: false
    },
    handleOpenPrivacyContract() {
        // 打开隐私协议页面
        wx.openPrivacyContract({})
    },
    handleAgreePrivacyAuthorization() {
        app.refresh()
    },
    search(event: WechatMiniprogram.InputConfirm) {
        wx.redirectTo({
            url: '/subpackage/search/search?q=' + event.detail.value,
        })
    },
    showApps() {
        var that = this
        var data = {
            object: 'content',
            action: 'getCities',
            fnExec: (res: any) => {
                that.setData({
                    forceApp: true,
                    apps: res,
                    loading: false,
                })
                this.setData({
                    showAppsB: true
                })
            }
        }
        app.apiCall(data)
    },
    gotoApp(e: WechatMiniprogram.Touch) {
        var that = this
        var api = e.currentTarget.dataset.api
        var showMOdalMoving = !wx.getStorageSync('askAgain') || false
        if (api.api != that.data.user.city && showMOdalMoving) {
            that.setData({
                newCity: api,
                newCityD: api.name.charAt(0).toUpperCase() + api.name.slice(1),
                showMovingModal: true,
                showAppsB: false
            })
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
            city: that.data.newCity.api
        }
        userService.save(data, () => {
            wx.showToast({
                title: 'City changed',
                duration: 2000,
                mask: false,
            })

            var user = wx.getStorageSync('user') || null
            user.city = that.data.newCity.api
            user.cityDisplay = that.data.newCity.name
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
    DontAskCity(e: WechatMiniprogram.SwitchChange) {
        this.setData({
            askagain: e.detail.value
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
            url: 'feed/get/?page=' + that.data.page,
            success(res: any) {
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
    cardSwiper(e: WechatMiniprogram.SwiperChange) {
        this.setData({
            cardCur: e.detail.current
        })
    },
    goFellow() {
        var api = wx.getStorageSync('api')
        app.navigate2({
            url: '/pages/page/iframe?url=' + app.globalData.urlApi + 'follow-us-' + api.api
        })
    },
    onLoad(options) {
        var that = this
        app.onLoad()
        var api = wx.getStorageSync('api')


        //#region privacy
        wx.getPrivacySetting({
            success: res => {
                if (res.needAuthorization) {
                    this.setData({
                        showPrivacy: true
                    })
                }
            },
        })
        //#endregion

        if (api == null || typeof api.id == 'undefined') {
            that.showApps()
        } else {
            that.setData({
                currentAPI: api.api
            })
        }

        //if it's a scan
        if (typeof options != 'undefined' && typeof options.scene != 'undefined') {
            //url decode the options
            var path = ''
            var api: any = null
            var arg = ''

            var scene = options.scene
            var sceneCut = scene.split('TT')
            var tmp = sceneCut[1].split('--')
            path = tmp[0]
            api = tmp[1]
            arg = sceneCut[0]

            wx.redirectTo({
                url: '/subpackage_admin/scan/scan?id=' + path + '&api=' + api + '&option=' + arg,
            })
        } else {
            userService.getUser(function (userData) {
                that.setData({
                    user: userData,
                    loading: false
                })

                app.callApi({
                    url: 'feed/get2/',
                    success(res: any) {
                        app.loading(false)
                        that.setData({
                            events: res.data.obj,
                            eventLoading: false,
                            loading: false
                        })
                    }
                })

                that.getFeed()

                app.callApi({
                    url: 'promo/getAll/',
                    success(res: any) {
                        that.setData({
                            promos: res.data.obj
                        })
                        setTimeout(() => {
                            var q = wx.createSelectorQuery()
                            q.select('.promo').boundingClientRect()
                            q.exec((restRect) => {
                                var maxHeight = 0
                                if (restRect != null && restRect.length > 0) {
                                    restRect.forEach((element: any) => {
                                        if (element != null && element.height > maxHeight) {
                                            maxHeight = element.height
                                        }
                                    });
                                    that.setData({
                                        promoHeight: maxHeight
                                    })
                                }
                            })
                        }, 500);
                    }
                })

                if (api != null && api.id > 0) {
                    that.setData({
                        appTitle: api.official_account,
                        base: api.api,
                        officialAccount: api.official_account
                    })
                }
            })

            userService.getArticlesUnread(nb => {
                that.setData({
                    nbArticle: nb
                })
            })

            that.setData({
                groupsUrl: encodeURIComponent(app.globalData.urlApi + '/wechat-groups-' + that.data.currentAPI)
            })
        }
    },
    changePromo() {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('.promo').boundingClientRect()
        q.exec((restRect) => {
            var maxHeight = 0
            if (restRect != null && restRect.length > 0) {
                restRect.forEach((element: any) => {
                    if (element != null && element.height > maxHeight) {
                        maxHeight = element.height
                    }
                });
                that.setData({
                    promoHeight: maxHeight
                })
            }
        })
    },
    onReady() {
        // userService.getUnreadNotification()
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
        var api = wx.getStorageSync('api')
        var path = '/pages/index/index?api=' + api.name
        var title = api.name + ' GoExpats'
        var imageUrl = app.globalData.mediasUrl + api.image

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                if (that.data.shareCard.title != '') {
                    title = that.data.shareCard.title
                }
            }
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: <ShareCard>{}
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    onShareAppMessage() {
        var share = this.shareFn()
        app.logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        var share = this.shareFn()
        app.logShare(share.path, 1)
        return share
    }
})