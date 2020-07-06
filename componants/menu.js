var user = require('../services/user.js');
var app = getApp();

Component({
        /**
         * 组件的属性列表
         */
        properties: {
                display: Boolean,
                lastTouch: Number,
                offset: Number,
                height: Number,
                animeTop: Boolean,
                position: String,
                submenuH: Number,
                accountImg: String,
                animationData: Object,
                isAdmin: Boolean,
                connected: String,
                noShare: {
                        type: Number,
                        value: 1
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
                accountImg: '../../pictures/menu/account.svg',
                animationData: {},
                isAdmin: false,
                connected: ''
        },

        /**
         * 组件的方法列表
         */
        methods: { // Inside All the methods
                goGroup: function() {
                        var domaine = app.globalData.subDomain
                        wx.redirectTo({
                                url: '../page/iframe?url=https://' + domaine + '.goexpats.com/wechat-groups',
                        })
                },
                goIndex: function(event) {
                        wx.reLaunch({
                                url: '../index/index',
                        })
                },
                goPlaces: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../places/places'
                        })
                },
                goEvents: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../events/events'
                        })
                },
                goReviews: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../reviews/reviews'
                        })
                },
                goAddListing: function() {
                        this.setData({
                                displayAdd: true
                        })
                },
                onClose() {
                        this.setData({
                                displayAdd: false
                        })
                },
                addListing(e) {
                        var s = {}
                        s.type = e.currentTarget.dataset.type
                        wx.setStorageSync('dataPost', s)
                        if (s.type == 'classified') {
                                wx.redirectTo({
                                        url: '../addListing/classified1'
                                })
                        }
                        wx.redirectTo({
                                url: '../addListing/addListing?type=' + s.type
                        })
                },
                goJobs: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../classifieds/classifieds?type=job-offer'
                        })
                },
                goPersonales: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../classifieds/classifieds?type=friendship-language-sports-partner'
                        })
                },
                goEbay: function(event) {
                        wx.redirectTo({
                                url: '../classifieds/sells'
                        })
                },
                goRoomate: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../classifieds/classifieds?type=roomate'
                        })
                },
                goJobSeeker: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../classifieds/classifieds?type=looking-for-a-job'
                        })
                },
                goTickets: function(event) {
                        wx.redirectTo({
                                url: '../tickets/tikets'
                        })
                },
                goBusiness: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../arts/arts?type=0'
                        });
                },
                goWhat: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../arts/arts?type=2'
                        });
                },
                goHowto: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../arts/arts?type=1'
                        });
                },
                goInquiries: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../inquiries/inquiries'
                        });
                },
                goLifestyle: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../arts/arts?type=3'
                        });
                },
                goMyaccount: function() {
                        wx.reLaunch({
                                url: '../account/account'
                        });
                },
                report: function() {
                        wx.redirectTo({
                                url: '/pages/page/go?id=' + app.globalData.support,
                        })
                },
                moderations: function() {
                        wx.redirectTo({
                                url: '/pages/moderation/moderation',
                        })
                },
                search: function(event) {
                        this.openClose()
                        wx.redirectTo({
                                url: '../search/search?q=' + event.detail.value,
                        })
                },
                slide(e) {
                        var that = this;
                        if (!that.data.animeTop) {
                                var y = e.touches[0].clientY;
                                if (that.data.lastTouch == 0) {
                                        that.setData({
                                                lastTouch: e.touches[0].clientY
                                        });
                                } else {
                                        var diffY = this.data.offset - (this.data.lastTouch - e.touches[0].clientY);
                                        if (diffY <= that.data.height && diffY >= that.data.height - 155) {

                                                this.setData({
                                                        lastTouch: e.touches[0].clientY,
                                                        offset: diffY
                                                });
                                        }
                                }
                        }

                        //first scroll
                        if (that.data.defaultOffset == 0) {
                                that.setData({
                                        defaultOffset: e.touches[0].clientY
                                });
                        }
                },
                scrollToTop: function(h) {
                        var that = this;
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
                scrollToBottom: function() {
                        var that = this;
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
                                this.scrollToBottom();
                        } else {
                                this.scrollToTop();
                        }
                },
                goMessage() {
                        wx.redirectTo({
                                url: '/pages/messages/messages',
                        })
                }
        },

        ready: function() {
                var that = this;
                var url = '../../pictures/menu/account.svg';
                that.setData({
                        accountImg: url,
                        offset: -1000,
                        height: 0,
                        submenuH: 0
                })

                wx.getSystemInfo({
                        success: function(res) {
                                var q = wx.createSelectorQuery().in(that)
                                q.select('#fixBMenu').boundingClientRect();
                                q.exec((restRect) => {
                                        var a = wx.createAnimation({
                                                duration: 0,
                                        })
                                        var h1 = restRect[0].height
                                        // a.height(restRect[0].height)
                                        // that.setData({
                                        //     animationMh: a.export()
                                        // })

                                        var q = wx.createSelectorQuery().in(that)
                                        q.select('#mainmenu').boundingClientRect()
                                        q.select('#submenu').boundingClientRect()
                                        q.exec((restRect) => {
                                                var diff = restRect[0].height + h1;
                                                that.setData({
                                                        offset: res.windowHeight - diff,
                                                        height: res.windowHeight - diff,
                                                        submenuH: restRect[1].height
                                                })
                                                that.scrollToBottom()
                                        });
                                });
                        },
                })

                user.getUser(function(userData) {
                        if (userData.account == 'registered') {
                                var version = Math.floor((Math.random() * 10000) + 1);
                                var url = app.globalData.urlApi + app.globalData.imagePath + 'profile/' + userData.uid + '.png?v=' + version;
                                var connected = 'connected'
                                that.setData({
                                        isAdmin: userData.is_admin,
                                        accountImg: url,
                                        connected,
                                        nbNotic: userData.notificationNb
                                })
                        }
                        user.userGetNbNotification(function(nb) {
                                that.setData({
                                        nbNotic: parseInt(nb.notification) + parseInt(nb.message),
                                        nbMessage: parseInt(nb.message)
                                })
                        })
                });
        }
})