var app = getApp()
var user = require('../../services/user.js')
var reviewService = require('../../services/reviewService.js')


Page({

    /**
     * Page initial data
     */
    data: {

    },
    //actionner of the search
    searchListing: function (event) {
        var that = this;
        that.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    //search function for the review
    searchF: function () {
        var that = this;

        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        app.callApi({
            url: 'object=content&action=search&q=' + that.data.query,

            success: function (res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function (res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },

    //arcodeon function to collapse/uncollapse
    arc: function (event) {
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
    selectReview: function (e) {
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
        //             url: 'object=content&action=testReviewed&listing_id=' + tmp.listing_id,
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
    selectComment: function (e) {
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
        //         url: 'object=content&action=testReviewed&listing_id=' + tmp.listing_id,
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

        //send the request
        var url = 'object=content&action=add';
        var s = wx.getStorageSync('dataPost')
        reviewService.postReview(s)

        // user.getUser(function(userData) {
        //     app.callApi({
        //         url: url,
        //         data: s,
        //         method: 'POST',
        //         success: function(res) {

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
        //                             url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type,
        //                             filePath: images[i],
        //                             name: 'file',
        //                             success: function(res) {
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
        //                     complete: function() {
        //                         wx.hideLoading();
        //                         wx: wx.hideNavigationBarLoading();
        //                     }
        //                 });
        //             }
        //         },
        //         fail: function(res) {},
        //         complete: function(res) {},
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