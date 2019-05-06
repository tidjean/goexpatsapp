// pages/report/report.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },

    submit: function(e) {
        console.log(e)
        if (e.detail.value.report == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please fill the description of your repport.',
            })
        }
        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        var pages = getCurrentPages();
        var pageTmp = pages[pages.length - 2];
        var page = {
            route: pageTmp.route,
            params: pageTmp.options
        }

        var userData = user.getUser();
        var data = {
            report: e.detail.value.report,
            page: page,
            user: userData.nickName,
            userId: userData.uid
        }
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=report',
            data: data,
            method: 'POST',
            dataType: 'json',
            responseType: 'text',
            success: function(res) {
                wx.navigateBack({
                    delta: 1,
                })
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showToast({
                    title: 'Report sent.',
                    icon: 'success',
                    duration: 2000,
                });
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var userData = user.getUser();
        var date = Date.now();
        var data = {
            userId: userData.uid,
            url: '/page/report',
            params: '',
            session: userData.session,
            time: new Date().toISOString().slice(0, 19).replace('T', ' ')
        }

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=counter',
            data: data,
            method: 'POST',
            dataType: 'json',
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})