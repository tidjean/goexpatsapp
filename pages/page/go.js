var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },

    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this;

        wx.showLoading({
            title: 'Loading',
            mask: true,
        });
        wx.showNavigationBarLoading();

        console.log(options)
        if (options.id == -1) {
            wx.redirectTo({
                url: '../account/account',
            })
        } else if (typeof options.type != 'undefined' && options.type == 'ticket') {
            wx.redirectTo({
                url: '/pages/tickets/tikets'
            })
        } else {
            app.callApi({
                url: 'object=content&action=getRedirect&id=' + options.id,
                success: function(res) {
                    var returnData = res.data.obj;
                    var urlR = '';
                    if (typeof options.wv != 'undefined' && options.wv == 1 && returnData.readmoreWechat != '') {
                        var url = encodeURIComponent(returnData.readmoreWechat);
                        wx.navigateTo({
                            url: '../page/iframe?url=' + url + '&title=' + returnData.title
                        })
                    }
                    switch (returnData.type) {
                        case 'directory':
                            urlR = '/pages/places/place?id=' + returnData.id;
                            break;
                        case 'events':
                            urlR = '/pages/events/event?id=' + returnData.id;
                            break;
                        case 'classifieds':
                            urlR = '/pages/classifieds/classified?id=' + returnData.id;
                            break;
                        case 'article':
                            urlR = '/pages/arts/art?id=' + returnData.id;
                            break;
                        default:
                            urlR = '/pages/index/index';
                            break;
                    }
                    wx.redirectTo({
                        url: urlR
                    })
                },
                fail: function(res) {
                    wx.redirectTo({
                        url: '../account/account'
                    })
                },
                complete: function(res) {},
            })
        }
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