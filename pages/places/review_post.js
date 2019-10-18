// pages/places/review_post.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        listing_id: 0,
        user: {},
        images: [],
        review: false
    },
    formSubmit: function(e) {
        var that = this;

        //loading
        wx.hideShareMenu();
        wx.showLoading({
            title: 'Loading',
            mask: true
        });

        //prepare the data to send
        var dataPost = e.detail.value;
        dataPost.listing_id = this.data.listing_id;
        dataPost.review = that.data.review;

        //send the request
        var userData = user.getUser();
        user.tracking(userData, 'review/post', dataPost);

        var url = app.globalData.urlApi + 'api.php?object=content&action=postReview&code=' + userData.wechatId;
        wx.request({
            url: url,
            data: dataPost,
            method: 'POST',
            success: function(res) {

                //upload the images if there is some
                if (that.data.images.length) {
                    dataPost.reviewId = res.data.obj.id;

                    var uploadTask = [];
                    for (var i = 0; i < that.data.images.length; i++) {

                        //send to the server
                        uploadTask[i] = wx.uploadFile({
                            url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + dataPost.listing_id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid,
                            filePath: that.data.images[i],
                            name: 'file',
                        })
                    }

                    for (var i = 0; i < that.data.images.length; i++) {
                        var totalfinished = 0;
                        uploadTask[i].onProgressUpdate(function(res) {
                            if (res.progress == 100) {
                                totalfinished++;
                            }
                            if (totalfinished == uploadTask.length) {
                                var pages = getCurrentPages();
                                var page = pages[pages.length - 2];
                                var red = "/" + page.route + "?id=" + page.options.id;

                                wx.navigateTo({
                                    url: red,
                                });
                            }
                        });
                    }
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    addPicture: function() {
        var that = this;
        wx.chooseImage({
            count: 5,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                that.setData({
                    images: that.data.images.concat(res.tempFilePaths)
                })
            }
        })
    },
    imageClick: function(e) {
        var that = this;
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function(res) {
                if (res.confirm) {
                    wx.previewImage({
                        current: that.data.images[e.currentTarget.dataset.i],
                        urls: that.data.images,
                    })
                } else {
                    var tmp = that.data.images;
                    tmp.splice(e.currentTarget.dataset.i, 1);
                    that.setData({
                        images: tmp
                    })
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })

    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;

        wx.hideShareMenu();
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        that.setData({
            listing_id: options.id,
            urlApi: app.globalData.urlApi,
            review: options.review
        });
        var userData = user.getUser('/pages/places/review_post?id=' + options.id);
        if (userData) {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            if (userData.account != 'registered') {
                that.setData({
                    nickName: '',
                    user: {
                        username: 'undefined',
                        uid: 1,
                        wechatId: 'undefined'
                    }
                });
                wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
                    confirmText: "Ok",
                    cancelText: "No",
                    success: function(res) {
                        if (res.confirm) {
                            wx.navigateTo({
                                url: '../account/account'
                            })
                        }
                    }
                })
            } else {
                that.setData({
                    uid: userData.uid,
                    user: userData
                });
            }
        }
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {

    }
})