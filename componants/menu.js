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
        accountImg: String
    },

    /**
     * 组件的初始数据
     */
    data: {
        display: 0,
        lastTouch: 0,
        offset: 10,
        height: 0,
        animeTop: false,
        position: 'down',
        submenuH: 0,
        accountImg: '../pictures/menu/account.png'
    },

    /**
     * 组件的方法列表
     */
    methods: { // Inside All the methods

        goIndex: function(event) {
            wx.reLaunch({
                url: '../index/index',
            })
        },
        goPlaces: function(event) {
            wx.navigateTo({
                url: '../places/places'
            })
        },
        goEvents: function(event) {
            wx.navigateTo({
                url: '../events/events'
            })
        },
        goReviews: function(event) {
            wx.navigateTo({
                url: '../reviews/reviews'
            })
        },
        goAddListing: function() {
            wx.navigateTo({
                url: '../addListing/addListing'
            })
        },
        goConnects: function() {
            wx.navigateTo({
                url: '../page/page?id=3193'
            })
        },
        goTickets: function(event) {
            wx.reLaunch({
                url: '../tickets/tikets'
            })
        },
        goJobs: function(event) {
            wx.navigateTo({
                url: '../classifieds/classifieds?type=job-offer'
            })
        },
        goPersonales: function(event) {
            wx.navigateTo({
                url: '../classifieds/classifieds?type=friendship-language-sports-partner'
            })
        },
        goEbay: function(event) {
            wx.navigateTo({
                url: '../classifieds/classifieds?type=second-hand-sales'
            })
        },
        goRoomate: function(event) {
            wx.navigateTo({
                url: '../classifieds/classifieds?type=roomate'
            })
        },
        goTickets: function(event) {
            wx.navigateTo({
                url: '../tickets/tikets'
            })
        },
        goTo: function(event) {
            wx.navigateTo({
                url: '../' + event.currentTarget.dataset.url
            })
        },
        goBusiness: function(event) {
            wx.navigateTo({
                url: '../arts/arts?type=0'
            });
        },
        goCommunity: function(event) {
            wx.navigateTo({
                url: '../arts/arts?type=2'
            });
        },
        goHowto: function(event) {
            wx.navigateTo({
                url: '../arts/arts?type=1'
            });
        },
        goInquiries: function(event) {
            wx.navigateTo({
                url: '../inquiries/inquiries'
            });
        },
        goLifestyles: function(event) {
            wx.navigateTo({
                url: '../arts/arts?type=3'
            });
        },
        goPostclassified: function() {
            wx.navigateTo({
                url: '../classifieds/post'
            })
        },
        tap: function() {
            this.setData({
                display: !this.data.display,
            });
        },
        goMyaccount: function() {
            wx.reLaunch({
                url: '../account/account'
            });
        },
        report: function() {
            wx.navigateTo({
                url: '/pages/report/report',
            })
        },
        search: function(event) {
            wx.navigateTo({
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
                    console.log(that.data.height, diffY, that.data.height - diffY)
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
        release() {
            var that = this;
            if (that.data.offset <= (that.data.height - 100)) {
                that.setData({
                    animeTop: true,
                    lastTouch: 0,
                })
                that.scrollToTop();
            } else {
                that.setData({
                    animeTop: true,
                    lastTouch: 0,
                })
                that.scrollToBottom();
            }
        },
        scrollToTop: function() {
            var that = this;
            if (that.data.offset > (that.data.height) - that.data.submenuH) {

                setTimeout(() => {
                    that.setData({
                        offset: that.data.offset - 10
                    })
                    that.scrollToTop();
                }, 1)
            } else {
                that.setData({
                    animeTop: false,
                    position: 'top'
                })
            }

        },
        scrollToBottom: function() {
            var that = this;
            if (that.data.offset < that.data.height) {

                setTimeout(() => {
                    that.setData({
                        offset: that.data.offset + 10
                    })
                    that.scrollToBottom();
                }, 1)
            } else {
                that.setData({
                    animeTop: false,
                    position: 'down'
                })
            }

        },
        openClose() {
            if (this.data.position == 'top') {
                this.scrollToBottom();
            } else {
                this.scrollToTop();
            }
        }
    },

    ready: function() {
        var that = this;

        var url = '../pictures/menu/account.png';
        that.setData({
            accountImg: url
        })

        wx.getSystemInfo({
            success: function(res) {
                var q = wx.createSelectorQuery().in(that)
                q.select('#mainmenu').boundingClientRect();
                q.select('#submenu').boundingClientRect();
                q.exec((restRect) => {
                    console.log(restRect)
                    var diff = restRect[0].height;
                    that.setData({
                        offset: res.windowHeight - diff,
                        height: res.windowHeight - diff,
                        submenuH: restRect[1].height
                    })
                    // if (that.data.position == 'top') {
                    //     var diff = that.data.height - that.data.submenuH;
                    //     console.log(that.data.offset, diff)
                    //     that.setData({
                    //         offset: that.data.height - that.data.submenuH
                    //     })
                    //     console.log(that.data.offset)
                    //     setTimeout(() => {
                    //         that.scrollToBottom();
                    //     }, 1500)
                    // }
                });
            },
        })
        

        user.getUser(function(userData) {
            if (userData.account == 'registered') {
                var version = Math.floor((Math.random() * 100) + 1);
                var url = app.globalData.urlApi + app.globalData.imagePath + 'profile/' + userData.uid + '.png?v=' + version;

                //test if the user need to change his email.
                
                that.setData({
                    accountImg: url,
                    badge: userData.forceEmail
                })
            }
        });
    }
})