// Converted from JS to TS
// TODO: Add proper TypeScript types
const user = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {

    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        getApp<IAppOption>().onLoad()
        getApp<IAppOption>().loading()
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
                getApp<IAppOption>().callApi({
                    url: 'content/getRedirect?id=' + options.id,
                    success(res) {
                        const returnData = res && res.data && res.data.obj ? res.data.obj : null;
                        // Guard against unexpected/missing response
                        if (!returnData || typeof returnData.type === 'undefined') {
                            // Fallback: redirect to home or admin page
                            wx.redirectTo({ url: '/pages/index/index' });
                            return;
                        }

                        let urlR = '';
                        if (typeof options.wv != 'undefined' && options.wv == 1 && returnData.readmoreWechat != '') {
                            const url = encodeURIComponent(returnData.readmoreWechat)
                            getApp<IAppOption>().navigate2({
                                url: '../page/iframe?url=' + url + '&title=' + returnData.title
                            })
                            return;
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
                    fail() {
                        wx.redirectTo({
                            url: '/subpackage_admin/account/account'
                        })
                    },
                    complete(res) { },
                })
            }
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