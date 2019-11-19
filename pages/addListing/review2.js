var app = getApp();
var user = require('../../services/user.js');

Page({

    /**
     * Page initial data
     */
    data: {
        items: {
            environment: 5,
            service: 5,
            quality: 5,
            price: 5,
            expatready: 5
        }
    },

    //when click on rater start
    bindchangeStars(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')
        console.log(e.currentTarget.id, e.detail.value)
        s.rating[e.currentTarget.id] = e.detail.value;
        wx.setStorageSync('dataPost', s)
        that.data.items[e.currentTarget.id] = e.detail.value;
        that.setData({
            items: that.data.items
        })
    },
    submit() {
        var that = this
        var url = app.globalData.urlApi + 'api.php?object=content&action=add';
        var s = wx.getStorageSync('dataPost')
        app.callApi({
            url: url,
            data: s,
            method: 'POST',
            success: function(res) {

                var returnData = res.data.obj;

                if (res.data.success) {

                    //define retrunr URL
                    var urlR = '/pages/index/index';

                    //upload the images if there is some
                    var images = wx.getStorageSync('images');
                    if (images.length) {
                        var type = '';
                        type = 'review';

                        var uploadTask = [];
                        user.getUser(function(userData) {

                            for (var i = 0; i < images.length; i++) {

                                //send to the server
                                uploadTask[i] = wx.uploadFile({
                                    url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + res.data.obj.id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type,
                                    filePath: images[i],
                                    name: 'file',
                                })
                            }


                            for (var i = 0; i < images.length; i++) {
                                var totalfinished = 0;
                                uploadTask[i].onProgressUpdate(function(res) {
                                    if (res.progress == 100) {
                                        totalfinished++;
                                    }
                                    if (totalfinished == uploadTask.length) {
                                        that.redirect(urlR);
                                    }
                                });
                            }
                        });
                    } else {
                        that.redirect(urlR);
                    }
                } else {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();

                    wx.showModal({
                        title: 'Error',
                        content: res.data.message,
                        confirmText: 'Ok',
                        complete: function() {
                            wx.hideLoading();
                            wx: wx.hideNavigationBarLoading();
                        }
                    });
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },

    //redirect after the content was added
    redirect: function(red) {
        user.getUser(function(userData) {
            if (userData.account == 'registered') {
                wx.redirectTo({
                    url: red,
                });
            } else {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'No account',
                    content: 'You post without logging first, your comment will need to  be approuved by our team before being published',
                    confirmText: 'Ok',
                    showCancel: false,
                    success: function(res) {
                        wx.redirectTo({
                            url: '/pages/index/index',
                        });
                    },
                    fail: function(res) {},
                    complete: function(res) {},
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
    onLoad: function(options) {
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