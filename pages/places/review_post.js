var user = require('../../services/user.js');
var review = require('../../services/review.js');

var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        listing_id: 0,
        user: {},
        images: [],
        review: false,
        rating: {
            environment: 5,
            quality: 5,
            service: 5,
            price: 5,
            expatready: 5,
        }
    },
    formSubmit: function(e) {
        var that = this;

        if (e.detail.value.title == '' && e.detail.value.comment == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a title and a body',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (e.detail.value.comment == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a body.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter your speudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //loading
            wx.showNavigationBarLoading();
            wx.showLoading({
                title: 'Loading',
                mask: true
            });

            //prepare the data to send
            var dataPost = e.detail.value;
            dataPost.listing_id = that.data.listing_id;
            dataPost.review = that.data.review;
            dataPost.rating = that.data.rating;

            //send the request
            var userData = user.getUser();
            user.tracking(userData, 'review/post', dataPost);

            var url = app.globalData.urlApi + 'api.php?object=content&action=postReview&code=' + userData.wechatId;
            wx.request({
                url: url,
                data: dataPost,
                method: 'POST',
                success: function(res) {

                    //get the last page
                    var pages = getCurrentPages();
                    var page = pages[pages.length - 2];
                    var red = "/" + page.route + "?id=" + page.options.id;

                    //upload the images if there is some
                    if (that.data.images.length) {
                        dataPost.reviewId = res.data.obj.id;

                        var uploadTask = [];
                        for (var i = 0; i < that.data.images.length; i++) {

                            //send to the server
                            uploadTask[i] = wx.uploadFile({
                                url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + dataPost.listing_id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=review',
                                filePath: that.data.images[i],
                                name: 'file',
                            })
                        }

                        for (var i = 0; i < that.data.images.length; i++) {
                            var totalfinished = 0;
                            uploadTask[i].onProgressUpdate(function(res) {
                                if (res.progress == 100) {
                                    console.log('total', totalfinished)
                                    totalfinished++;
                                }
                                if (totalfinished == uploadTask.length) {
                                    that.redirect(red);
                                }
                            });
                        }
                    } else {
                        that.redirect(red);
                    }
                },
                fail: function(res) {},
                complete: function(res) {},
            })
        }
    },
    redirect: function(red) {
        var userData = user.getUser();
        if (userData.account == 'registered') {
            wx.navigateTo({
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
                    wx.navigateTo({
                        url: red,
                    });
                },
                fail: function(res) {},
                complete: function(res) {},
            })
        }
    },
    addPicture: function() {
        var that = this;
        wx.chooseImage({
            count: 9 - that.data.images.length,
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
    bindchangeStars(e) {
        console.log(e);
        var tmp = this.data.rating;
        tmp[e.currentTarget.id] = e.detail.value;
        this.setData({
            rating: tmp
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;

        var comment = review.getReview();
        if (comment) {
            that.setData({
                comment: comment
            })
        }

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