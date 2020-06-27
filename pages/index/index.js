var user = require('../../services/user.js');
var app = getApp();
import {
    $wuxNotification
} from '../../dist/index'


//index.js
var app = getApp()
Page({
    data: {
        feed: {},
        reviews: [],
        places: [],
        events: [],
        articles: [],
        coupons: []
    },
    cardSwiper(e) {
        this.setData({
          cardCur: e.detail.current
        })
      },
    search: function(event) {
        wx.navigateTo({
            url: '../search/search?q=' + event.detail.value,
        })
    },
    goPlace: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    goPlaces: function() {
        wx.navigateTo({
            url: '../places/places'
        })
    },
    goEvents: function() {
        wx.navigateTo({
            url: '../events/events'
        })
    },
    goArticles: function() {
        wx.navigateTo({
            url: '../arts/arts?type=0'
        });
    },
    goReviews: function(event) {
        wx.navigateTo({
            url: '../reviews/reviews'
        })
    },
    goTickets: function(event) {
        wx.navigateTo({
            url: '../tickets/tickets'
        })
    },
    goTicket: function(event) {
        wx.navigateTo({
            url: '../tickets/ticket?id=' + event.currentTarget.dataset.id,
        })
    },
    goFeed: function(event) {
        switch (event.currentTarget.dataset.type) {
            case 'event':
                wx.navigateTo({
                    url: '../events/event?id=' + event.currentTarget.dataset.id
                })
                break;
            case 'place':
                wx.navigateTo({
                    url: '../places/place?id=' + event.currentTarget.dataset.id
                })
                break;
        }
    },
    onLoad: function(options) {

        var scene = decodeURIComponent(options.scene)
        if (typeof scene != 'undefined') {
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
        }
        var that = this;
        wx.showNavigationBarLoading();
        user.getUser(function(userData) {
            app.callApi({
                url: 'object=ticket&action=getFeedTicket&id=' + userData.uid,
                success: function(res) {
                    that.setData({
                        coupons: res.data.obj
                    });
                }
            });

            app.callApi({
                url: 'object=feed&action=get2',
                success: function(res) {
                    that.setData({
                        reviews: res.data.obj.reviews,
                        places: res.data.obj.places,
                        events: res.data.obj.events,
                        articles: res.data.obj.articles
                    });
                    wx.hideNavigationBarLoading();
                }
            });
        });
    },
    onReady: function() {
        user.getUnreadNotification()
    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {
        return {
            title: app.globalData.title + ' GoExpats',
            path: '/pages/index/index',
            success: function(res) {},
            fail: function(res) {}
        }
    }
})