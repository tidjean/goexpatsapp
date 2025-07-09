// Converted from JS to TS
// TODO: Add proper TypeScript types

const { approvedMedia } = require('../../services/mediaService.js');
var user = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {
        support: getApp<IAppOption>().globalData.support
    },
    goNotificaion(e) {
        var url = '';
        switch (e.currentTarget.dataset.type) {
            case 'message':
                url = '/subpackage/messages/message?uid=' + e.currentTarget.dataset.id
                break;
            case 'ticket':
                url = '/subpackage/tickets/ticket?id=' + e.currentTarget.dataset.id
                break;
            case 'banner':
                url = '/subpackage_admin/banners/banner?id=' + e.currentTarget.dataset.id
                break;
            case 'account':
                url = '/subpackage_admin/account/editProfile'
                break;
            default:
                url = '../../pages/page/go?id=' + e.currentTarget.dataset.id
                break;
        }
        getApp<IAppOption>().navigate2({
            url
        })
    },
    redirectSupport() {
        var that = this
        getApp<IAppOption>().navigate2({
            url: "/subpackage/messages/message?uid=" + that.data.support
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad() {
        var that = this
        var version = Math.floor((Math.random() * 10000) + 1)
        getApp<IAppOption>().loading()

        user.getUser((userData) => {
            that.setData({
                user: userData,
                version
            })
            user.getNotification((notifications) => {
                that.setData({
                    notifications
                })
            })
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