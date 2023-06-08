var app = getApp()
var user = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {

    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        app.onLoad()
        app.loading()
        user.getUser(userData => {
            if (options.id == -1) {
                wx.redirectTo({
                    url: 'pages/index/index',
                })
            } else if (typeof options.type != 'undefined' && options.type == 'ticket') {
                wx.redirectTo({
                    url: '/subpackage/tickets/tickets'
                })
            } else {
                if (typeof options.scene == 'string') {
                    options.id = options.scene
                }
                app.callApi({
                    url: 'content/getRedirect/?id=' + options.id,
                    success: function (res) {
                        var returnData = res.data.obj;
                        var urlR = '';
                        if (typeof options.wv != 'undefined' && options.wv == 1 && returnData.readmoreWechat != '') {
                            var url = encodeURIComponent(returnData.readmoreWechat)
                            app.navigate2({
                                url: '../page/iframe?url=' + url + '&title=' + returnData.title
                            })
                        }
                        switch (returnData.type) {
                            case 'directory':
                                urlR = '/pages/places/place?id=' + returnData.id
                                break;
                            case 'events':
                                urlR = '/pages/events/event?id=' + returnData.id
                                break;
                            case 'classifieds':
                                urlR = '/pages/classifieds/classified?id=' + returnData.id
                                break;
                            case 'article':
                                urlR = '/pages/arts/art?id=' + returnData.id
                                break;
                            default:
                                urlR = '/pages/index/index';
                                break;
                        }
                        if (typeof options.cardId != 'undefined') {
                            urlR += '&cardId=' + options.cardId
                        }
                        wx.redirectTo({
                            url: urlR
                        })
                    },
                    fail: function () {
                        wx.redirectTo({
                            url: '/subpackage_admin/account/account'
                        })
                    },
                    complete: function (res) { },
                })
            }
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})