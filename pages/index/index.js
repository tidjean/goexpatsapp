var user = require('../../services/user.js')
var app = getApp()
import {
    $wuxNotification
} from '../../dist/index'


//index.js
var app = getApp()
Page({
    data: {
        appTitle: app.globalData.title,
        feed: {},
        reviews: [],
        places: [],
        events: [],
        articles: [],
        coupons: [],
        loading: true,
        page: 0,
        showAppsB: false,
        apps: app.globalData.appGoexpats
    },
    showApps() {
        this.setData({
            showAppsB: true
        })
    },
    gotoApp(e) {
        var appId = e.currentTarget.dataset.appid
        app.navigate2MiniProgram({
            appId,
            path: '/pages/index/index',
            envVersion: 'develop'
        })
        wx.getSetting({
            withSubscriptions: true,
            success: (result) => {},
            fail: (res) => {},
            complete: (res) => {},
        })
    },
    onClose() {
        this.setData({
            showAppsB: false
        })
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
    onLoad: function (options) {
        var that = this

        var urls = [
            app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Home-page-1.jpg',
            app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Home-page-2.jpg',
            app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Home-page3.jpg'
        ]
        app.demo(urls, 'home')
        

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
                app.callApi({
                    url: 'object=ticket&action=getFeedTicket&id=' + userData.uid,
                    success: function (res) {
                        that.setData({
                            coupons: res.data.obj
                        })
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
    onShareAppMessage: function () {
        return {
            title: app.globalData.title + ' GoExpats',
            path: '/pages/index/index',
            success: function (res) {},
            fail: function (res) {}
        }
    },
    onShareTimeline() {
        return {
            title: app.globalData.title + ' GoExpats',
        }
    }
})