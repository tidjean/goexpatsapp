var user = require('../../services/user.js')
var reviewService = require('../../services/reviewService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        items: {
            environment: 0,
            service: 0,
            quality: 0,
            price: 0,
            expatready: 0
        }
    },

    //when click on rater start
    bindchangeStars(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')
        s.rating[e.currentTarget.id] = e.detail.value;
        wx.setStorageSync('dataPost', s)
        that.data.items[e.currentTarget.id] = e.detail.value;
        that.setData({
            items: that.data.items
        })
    },
    submit() {
        var s = wx.getStorageSync('dataPost')

        reviewService.postReview(s)

        // user.getUser(function (userData) {
        //     app.callApi({
        //         url: url,
        //         data: s,
        //         method: 'POST',
        //         success: function (res) {

        //             var returnData = res.data.obj;

        //             if (res.data.success) {

        //                 //define retrunr URL
        //                 var urlR = '/pages/index/index';

        //                 //upload the images if there is some
        //                 var images = wx.getStorageSync('images')
        //                 wx.removeStorageSync('images')

        //                 if (images.length) {
        //                     var type = '';
        //                     type = 'listing';

        //                     var uploadTask = [];
        //                     var countUpFinished = 0
        //                     var totalCount = images.length
        //                     for (var i = 0; i < images.length; i++) {

        //                         //send to the server
        //                         uploadTask[i] = wx.uploadFile({
        //                             url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + returnData.return.id + '&review_id=' + returnData.id + '&user_id=' + userData.uid + '&type=review&i=' + i,
        //                             filePath: images[i],
        //                             name: 'file',
        //                             success: function (res) {
        //                                 var data = JSON.parse(res.data)
        //                                 if (data.success == false) {
        //                                     wx.showModal({
        //                                         title: 'Error',
        //                                         content: data.message,
        //                                         confirmText: 'Ok',
        //                                         showCancel: false
        //                                     })
        //                                 }
        //                                 countUpFinished++
        //                                 if (countUpFinished == totalCount) {
        //                                     app.loading(false)
        //                                     that.setData({
        //                                         notification: true
        //                                     })
        //                                 }
        //                             }
        //                         })
        //                     }
        //                 } else {
        //                     app.loading(false)
        //                     that.setData({
        //                         notification: true
        //                     })
        //                 }
        //             } else {
        //                 wx.hideLoading();
        //                 wx.hideNavigationBarLoading();

        //                 wx.showModal({
        //                     title: 'Error',
        //                     content: res.data.message,
        //                     confirmText: 'Ok',
        //                     showCancel: false
        //                 });
        //             }
        //         },
        //         fail: function (res) {},
        //         complete: function (res) {},
        //     })
        // })
    },

    //redirect after the content was added
    redirect: function (red) {
        user.getUser(function (userData) {
            if (userData.is_admin) {
                wx.redirectTo({
                    url: red,
                });
            } else {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'Moderation',
                    content: 'Your post will be moderate by our team before being published',
                    confirmText: 'Ok',
                    showCancel: false,
                    success: function (res) {
                        wx.redirectTo({
                            url: '/pages/index/index',
                        });
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            }
            wx.removeStorageSync('dataPost')
            wx.removeStorageSync('images')
        });
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        if (typeof s.rating == 'undefined') {
            s.rating = that.data.items
            wx.setStorageSync('dataPost', s)
        } else {
            var list = ['environment', 'quality', 'service', 'price', 'expatready']
            var that = this
            var s = wx.getStorageSync('dataPost')

            for (var i = 0; i < list.length; i++) {
                if (typeof s.rating[list[i]] != 'undefined') {
                    that.data.items[list[i]] = s.rating[list[i]];
                }
            }
            that.setData({
                items: that.data.items
            })
        }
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