var app = getApp();
var user = require('../../services/user.js');

Page({

    /**
     * Page initial data
     */
    data: {

    },
    //actionner of the search
    searchListing: function(event) {
        var that = this;
        that.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    //search function for the review
    searchF: function() {
        var that = this;

        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=search&q=' + that.data.query,

            success: function(res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },

    //arcodeon function to collapse/uncollapse
    arc: function(event) {
        var that = this;
        if (that.data.activeClass == event.currentTarget.dataset.arc) {
            that.setData({
                activeClass: '',
            })
        } else {
            that.setData({
                activeClass: event.currentTarget.dataset.arc,
            })
        }
    },
    //select a listing of a review
    selectReview: function(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')

        s.listing_id = e.currentTarget.dataset.id;
        s.review = 1;
        s.type = 'review';
        wx.setStorageSync('dataPost', s)
        //test if already reviewed
        // user.getUser(function (userData) {
        //     if (userData.uid > 0) {
        //         wx.showNavigationBarLoading();
        //         wx.showLoading({
        //             title: 'Loading',
        //             mask: true
        //         });
        //         app.callApi({
        //             url: app.globalData.urlApi + 'api.php?object=content&action=testReviewed&listing_id=' + tmp.listing_id,
        //             method: 'GET',
        //             success: function (res) {
        //                 if (res.data.obj.result) {
        //                     wx.showModal({
        //                         title: 'Already reviewed',
        //                         content: 'You already reviewed on this, thank you.',
        //                         showCancel: false,
        //                         confirmText: 'Ok',
        //                         success: function (res) { },
        //                         fail: function (res) { },
        //                         complete: function (res) { },
        //                     })
        //                 } else {
        //                     var items = {
        //                         environment: 5,
        //                         quality: 5,
        //                         service: 5,
        //                         price: 5,
        //                         expatready: 5
        //                     }
        //                     that.setData({
        //                         items: items,
        //                         dataPost: tmp,
        //                         action: "ranking"
        //                     })
        //                 }
        //             },
        //             fail: function (res) { },
        //             complete: function (res) {
        //                 wx.hideLoading();
        //                 wx.hideNavigationBarLoading();
        //             },
        //         })
        //     } else {
        wx.navigateTo({
            url: 'review2',
        })
        // }
        // });
    },
    //select a listing for the comment
    selectComment: function(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')

        s.listing_id = e.currentTarget.dataset.id;
        s.review = 0;
        s.type = 'review';
        wx.setStorageSync('dataPost', s)

        //test if already reviewed
        // var userData = user.getUser(function (userData) {
        // if (userData.uid > 0) {
        //     wx.showNavigationBarLoading();
        //     wx.showLoading({
        //         title: 'Loading',
        //         mask: true
        //     });
        //     app.callApi({
        //         url: app.globalData.urlApi + 'api.php?object=content&action=testReviewed&listing_id=' + tmp.listing_id,
        //         method: 'GET',
        //         success: function (res) {
        //             if (res.data.obj.result) {
        //                 wx.showModal({
        //                     title: 'Already reviewed',
        //                     content: 'You already reviewed on this, thank you.',
        //                     showCancel: false,
        //                     confirmText: 'Ok',
        //                     success: function (res) { },
        //                     fail: function (res) { },
        //                     complete: function (res) { },
        //                 })
        //             } else {
        //                 that.setData({
        //                     dataPost: tmp
        //                 });
        //                 that.sendData();
        //             }
        //         },
        //         fail: function (res) { },
        //         complete: function (res) {
        //             wx.hideLoading();
        //             wx.hideNavigationBarLoading();
        //         },
        //     })
        // } else {
        app.loading();

        user.getUser(function(userData) {
            //send the request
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
                            user.getUser(function(userData) {

                                var uploadTask = [];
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
        });
        // }
        // });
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