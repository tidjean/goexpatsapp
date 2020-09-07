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
        edit: false,
        rating: {
            environment: 0,
            quality: 0,
            service: 0,
            price: 0,
            expatready: 0,
        },
        anonymous: false
    },
    formSubmit: function (e) {
        var that = this;

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if ((that.data.user.account != 'registered' || that.data.anonymous) && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter your speudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //loading
            app.loading();

            //prepare the data to send
            var dataPost = e.detail.value;
            dataPost.listing_id = that.data.listing_id
            dataPost.review = that.data.review
            dataPost.rating = that.data.rating
            dataPost.anonymous = that.data.anonymous

            //send the request
            user.getUser(function (userData) {

                if (that.data.edit) {
                    var url = 'object=review&action=edit';
                    dataPost.id = that.data.rid;
                } else {
                    var url = 'object=review&action=add';
                }
                review.setReview('');
                app.callApi({
                    url: url,
                    data: dataPost,
                    method: 'POST',
                    success: function (res) {
                        if (res.data.success) {
                            //get the last page
                            var pages = getCurrentPages();
                            if (pages.length > 1) {
                                var page = pages[pages.length - 2];
                                var red = "/" + page.route + "?id=" + page.options.id;
                            } else {
                                var red = '/pages/page/go?id=' + that.data.listing_id
                            }
                            //upload the images if there is some
                            if (that.data.images.length) {
                                dataPost.reviewId = res.data.obj.id;

                                var uploadTask = [];
                                var countUpFinished = 0
                                var totalCount = that.data.images.length

                                for (var i = 0; i < that.data.images.length; i++) {

                                    //send to the server
                                    uploadTask[i] = wx.uploadFile({
                                        url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + dataPost.listing_id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=review&i=' + i,
                                        filePath: that.data.images[i],
                                        name: 'file',
                                        success: function (res) {
                                            var data = JSON.parse(res.data)
                                            if (data.success == false) {
                                                wx.showModal({
                                                    title: 'Error',
                                                    content: data.message,
                                                    confirmText: 'Ok',
                                                    showCancel: false
                                                })
                                                //remove the image from the list
                                                var tmp = that.data.images;
                                                tmp.splice(data.i, 1);
                                                that.setData({
                                                    images: tmp
                                                })

                                            }
                                            countUpFinished++
                                            if (countUpFinished == totalCount) {
                                                app.loading(false)
                                                if (that.data.anonymous) {
                                                    wx.showModal({
                                                        title: 'Complete',
                                                        content: 'Thank for your comment, we will review it very soon.',
                                                        showCancel: false,
                                                        confirmText: 'Ok',
                                                        success: function (res) {
                                                            wx.redirectTo({
                                                                url: '../index/index',
                                                            })
                                                        },
                                                    })
                                                } else {
                                                    that.setData({
                                                        notification: true,
                                                        redirection: red
                                                    })
                                                }
                                            }
                                        }
                                    })
                                }
                            } else {
                                app.loading(false)
                                if (that.data.anonymous) {
                                    wx.showModal({
                                        title: 'Complete',
                                        content: 'Thank for your comment, we will review it very soon.',
                                        showCancel: false,
                                        confirmText: 'Ok',
                                        success: function (res) {
                                            wx.redirectTo({
                                                url: '../index/index',
                                            })
                                        },
                                    })
                                } else {
                                    that.setData({
                                        notification: true,
                                        redirection: red
                                    })
                                }
                            }
                        } else {
                            app.loading(false)
                            wx.showModal({
                                title: 'Error',
                                content: res.data.message,
                                confirmText: 'Ok',
                                showCancel: false
                            })
                        }
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            });
        }
    },
    redirect: function (red) {
        app.loading(false)
        user.getUser(function (userData) {
            if (userData.is_admin) {
                wx.navigateTo({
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
                        wx.navigateTo({
                            url: red,
                        });
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            }
        });
    },
    addPicture: function () {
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
    imageClick: function (e) {
        var that = this;
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function (res) {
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
            fail: function (res) {},
            complete: function (res) {},
        })
    },
    bindchangeStars(e) {
        var tmp = this.data.rating;
        tmp[e.currentTarget.id] = e.detail.value;
        this.setData({
            rating: tmp
        })
    },
    gallery() {
        var that = this;
        wx.navigateTo({
            url: '/pages/gallery/gallery?id=' + that.data.listing_id + '&rid=' + that.data.rid,
        })
    },
    anonymous(e) {
        this.setData({
            anonymous: e.detail.value
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this;

        var title = review.getReview();
        if (title) {
            that.setData({
                title: title,
            });
        }

        that.setData({
            listing_id: options.id,
            urlApi: app.globalData.urlApi,
            review: options.review
        });

        user.getUser(function (userData) {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            user: userData
            if (userData.account != 'registered') {
                that.setData({
                    login: true
                })
            } else {
                that.setData({
                    uid: userData.uid,
                    user: userData
                });

                if (options.rid > 0) {
                    app.loading();
                    app.callApi({
                        url: 'object=review&action=get&id=' + options.rid,
                        success: function (res) {
                            that.setData({
                                edit: true,
                                rating: res.data.obj.rating,
                                title: res.data.obj.title,
                                comment: res.data.obj.comments,
                                rid: options.rid,
                                id: res.data.obj.pid,
                                listing_id: res.data.obj.pid
                            })
                        },
                        fail: function (res) {},
                        complete: function (res) {
                            app.loading(false);
                        },
                    })
                }
            }
        });
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {

    }
})