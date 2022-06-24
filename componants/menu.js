var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * 组件的属性列表
     */
    properties: {
        showModalModeration: {
            type: Boolean,
            default: false
        },
        market: {
            type: Boolean,
            default: false
        },
    },

    /**
     * 组件的初始数据
     */
    data: {
        display: 0,
        lastTouch: 0,
        offset: -1000,
        height: 0,
        animeTop: false,
        position: 'down',
        submenuH: 0,
        accountImg: '',
        animationData: {},
        isAdmin: false,
        connected: '',
        showAccountPopup: false,
        login: false,
        login2: false,
        support: app.globalData.support,
        uid: 0,
        dev: false,

        //circle menu
        isPopping: false,
        animPlace: {},
        animTicket: {},
        animEvent: {},
        animClassified: {},
        animReview: {},
        animSell: {},
        animBg: {},

        //language
        ln: {
            search: 'COMMON_SEARCH',
        }
    },

    /**
     * 组件的方法列表
     */
    methods: { // Inside All the methods
        goGroup: function () {
            var api = wx.getStorageSync('api')
            var urlApi = app.globalData.urlApi
            wx.redirectTo({
                url: '/pages/page/iframe?url=' + urlApi + '/wechat-groups-' + api.api,
            })
        },
        goPlaces: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/places/places'
            })
        },
        goEvents: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/events/events'
            })
        },
        goReviews: function () {
            this.openClose()
            wx.redirectTo({
                url: '/subpackage/reviews/reviews'
            })
        },
        goAddListing: function () {
            this.setData({
                displayAdd: true
            })
        },
        goJobs: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=job-offer'
            })
        },
        goPersonales: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=friendship-language-sports-partner'
            })
        },
        goRoomate: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=roomate'
            })
        },
        goJobSeeker: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=looking-for-a-job'
            })
        },
        goInquiries: function () {
            this.openClose()
            wx.redirectTo({
                url: '/pages/inquiries/inquiries'
            })
        },
        goMyaccount: function () {
            var that = this
            user.getUser(userData => {
                if (userData.account == 'registered') {
                    that.setData({
                        showAccountPopup: !this.data.showAccountPopup
                    })
                } else {
                    that.setData({
                        login: true
                    })
                }
            })
        },
        refreshAccount() {
            var that = this
            console.log('--------4')

            wx.setStorageSync('user', null)

            that.setData({
                userLoading: true
            })
            user.login(userData => {
                that.setData({
                    userLoading: false
                })
                if (userData.account == 'blacklisted') {

                } else if (userData.uid > 1) {

                } else {
                    that.setData({
                        login: true
                    })
                }
            })
        },
        search: function (event) {
            this.openClose()
            wx.redirectTo({
                url: '/subpackage/search/search?q=' + event.detail.value,
            })
        },
        slide(e) {
            var that = this
            if (!that.data.animeTop) {
                var y = e.touches[0].clientY
                if (that.data.lastTouch == 0) {
                    that.setData({
                        lastTouch: e.touches[0].clientY
                    })
                } else {
                    var diffY = this.data.offset - (this.data.lastTouch - e.touches[0].clientY)
                    if (diffY <= that.data.height && diffY >= that.data.height - 155) {

                        this.setData({
                            lastTouch: e.touches[0].clientY,
                            offset: diffY
                        })
                    }
                }
            }

            //first scroll
            if (that.data.defaultOffset == 0) {
                that.setData({
                    defaultOffset: e.touches[0].clientY
                })
            }
        },
        scrollToTop: function (h) {
            var that = this
            var a = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-in-out',
                delay: 0,
            })
            a.top(that.data.height - that.data.submenuH).step()
            that.setData({
                animationData: a.export(),
                position: 'top'
            })
        },
        scrollToBottom: function () {
            var that = this
            var a = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-in-out',
                delay: 0,
            })
            a.top(that.data.height).step()
            that.setData({
                animationData: a.export(),
                position: 'down'
            })
        },
        openClose() {
            if (this.data.position == 'top') {
                this.scrollToBottom()
            } else {
                this.scrollToTop()
            }
        },
        closePop() {
            this.setData({
                displayAdd: false,
                showAccountPopup: false,
                showModalModeration: false
            })
        },
        openModeration() {
            this.setData({
                showModalModeration: true
            })
        },
        showLogin() {
            this.setData({
                login2: true
            })
        },

        //circle menu
        plus: function () {
            if (!this.data.isPopping) {
                //缩回动画
                this.popp()
                this.setData({
                    isPopping: false
                })
            } else if (this.data.isPopping) {
                //弹出动画
                this.takeback()
                this.setData({
                    isPopping: true
                })
            }
        },
        popp: function () {
            //plus顺时针旋转
            var animationPlace = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
                transformOrigin: '0  50% 0'
            })
            var animationEvent = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
            })
            var animationReview = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
                // transformOrigin: '0  50% 0'
            })
            var animationTicket = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
            })

            var animationClassified = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
            })

            var animationSell = wx.createAnimation({
                duration: 400,
                delay: 200,
                timingFunction: 'ease-out',
            })
            var animationBg = wx.createAnimation({
                duration: 200,
                timingFunction: 'ease-out',
                // transformOrigin: '0  50% 0'

            })

            wx.getSystemInfo({
                success: (result) => {
                    var width = result.windowWidth / 2
                    var widthIcone = 60 / 2
                    animationPlace.translate(width * (-0.89) + widthIcone, 0).rotateZ(-360).opacity(1).step()
                    animationEvent.translate(width * (-0.60) + widthIcone, width * -0.3).rotateZ(-360).opacity(1).step()
                    animationReview.translate(width * (-0.3) + widthIcone, width * -0.5).rotateZ(-360).opacity(1).step()

                    animationTicket.translate(width * 0.3, width * -0.5).rotateZ(360).opacity(1).step()
                    animationClassified.translate(width * 0.6, width * -0.3).rotateZ(360).opacity(1).step()
                    animationSell.translate(width * 0.89 + 0, 0).rotateZ(360).opacity(1).step()

                    animationBg.scale(1, 1).opacity(1).step()

                    this.setData({
                        animPlace: animationPlace.export(),
                        animTicket: animationTicket.export(),
                        animEvent: animationEvent.export(),
                        animClassified: animationClassified.export(),
                        animReview: animationReview.export(),
                        animSell: animationSell.export(),
                        animBg: animationBg.export(),
                    })
                },
            })

        },
        //收回动画
        takeback: function () {
            //plus逆时针旋转
            var animationPlace = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationTicket = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationEvent = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationClassified = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationReview = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationSell = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-out'
            })
            var animationBg = wx.createAnimation({
                duration: 50,
                delay: 400,
                timingFunction: 'ease-out'
            })

            animationTicket.translate(0, 0).rotateZ(0).opacity(0).step()
            animationEvent.translate(0, 0).rotateZ(0).opacity(0).step()
            animationClassified.translate(0, 0).rotateZ(0).opacity(0).step()
            animationReview.translate(0, 0).rotateZ(0).opacity(0).step()
            animationSell.translate(0, 0).rotateZ(0).opacity(0).step()
            animationPlace.translate(0, 0).rotateZ(0).opacity(0).step()
            animationBg.scale(0).opacity(0).step()

            this.setData({
                animBg: animationBg.export(),
                animPlace: animationPlace.export(),
                animTicket: animationTicket.export(),
                animEvent: animationEvent.export(),
                animClassified: animationClassified.export(),
                animReview: animationReview.export(),
                animSell: animationSell.export(),
            })
        },
        clearCache() {
            var data = {
                object: 'content',
                action: 'clear_cache',
                fnExec: function () {
                    wx.showToast({
                        title: 'Success',
                    })
                }
            }
            app.apiCall(data)
        },
        clearlanguage() {
            wx.clearStorageSync('ln')
            wx.clearStorageSync('ln_hash')
            wx.clearStorageSync('language')
            app.refresh()
        }
    },

    ready: function () {
        var that = this
        var jConf = require('../appConfigLocal.js')
        var api = wx.getStorageSync('api')

        var l = require("../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
            })
        })

        var base = app.globalData.urlApi
        var imagePath = app.globalData.imagePath
        if (typeof app.globalData.urlApi == 'undefined') {
            base = jConf.conf.urlApi
        }
        if (typeof app.globalData.imagePath == 'undefined') {
            imagePath = jConf.conf.imagePath
        }
        var url = app.globalData.mediasUrl + 'profile/anonymous.png'
        that.setData({
            accountImg: url,
            offset: -1000,
            height: 0,
            submenuH: 0
        })

        app.ln('COMMON_OK', () => {
            wx.getSystemInfo({
                success: function (res) {
                    var q = wx.createSelectorQuery().in(that)
                    q.select('#fixBMenu').boundingClientRect().in(that)
                    q.exec((restRect) => {
                        if (restRect.length > 0 && restRect[0] != null) {
                            var h1 = restRect[0].height
                            var q = wx.createSelectorQuery().in(that)
                            q.select('#mainmenu').boundingClientRect()
                            q.select('#submenu').boundingClientRect()
                            q.exec((restRect) => {
                                var diff = restRect[0].height + h1
                                that.setData({
                                    offset: res.windowHeight - diff,
                                    height: res.windowHeight - diff,
                                    submenuH: restRect[1].height
                                })
                                that.scrollToBottom()
                            })
                        }
                    })
                },
            })

            user.getUser(userData => {
                if (userData.account == 'registered') {
                    var url = userData.userImg
                    var connected = 'connected'
                    that.setData({
                        isAdmin: userData.isAdmin,
                        isOwner: userData.isOwner,
                        hasBanner: userData.hasBanner,
                        accountImg: url,
                        uid: userData.uid,
                        userName: userData.name,
                        connected,
                    })
                }
                user.userGetNbNotification(function (nb) {
                    var moderation = [];
                    if (typeof nb.moderation == 'object') {
                        Object.keys(nb.moderation).map(key => {
                            moderation.push({
                                db: key,
                                nb: nb.moderation[key]
                            })
                        });
                    }
                    that.setData({
                        nbNotic: parseInt(nb.notification) + parseInt(nb.message) + parseInt(nb.stuff),
                        nbMessage: parseInt(nb.message),
                        nbStuff: parseInt(nb.stuff),
                        nbNotification: parseInt(nb.notification),
                        nbmoderationBanner: parseInt(nb.moderationBanner),
                        nbBanner: parseInt(nb.banner),
                        nbModerationTotal: parseInt(nb.moderationTotal),
                        nbArticle: nb.articles,
                        moderation
                    })

                    var pages = getCurrentPages()
                    var page = pages[pages.length - 1]
                    if (page.route == 'pages/index/index') {
                        page.setData({
                            nbTickets: nb.tickets
                        })
                    }
                })
            })
        })

        //animation loading account menu
        var a = wx.createAnimation({
            duration: 4000,
            timingFunction: 'ease-in-out',
            delay: 0,
        })
        a.rotate(90000)
    }
})