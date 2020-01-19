var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {},
        images: [],
        dataPost: {},
        action: 'main',
        items: null,
    },
    formSubmit: function(e) {
        var that = this;

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter a caption.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter your pseudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //ask type of content
            var s = wx.getStorageSync('dataPost')
            s.title = e.detail.value.title;
            s.comment = e.detail.value.comment;
            s.alias = e.detail.value.alias;

            //Save the title and the body
            if (typeof s.type == 'undefined') {
                wx.showActionSheet({
                    itemList: ['Place', 'Event', 'Review/Comment', 'Classified'],
                    success: function(res) {
                        switch (res.tapIndex) {
                            case 0:
                                s['type'] = 'place';
                                break;
                            case 1:
                                s['type'] = 'event';
                                break;
                            case 2:
                                s['type'] = 'review';
                                break;
                            case 3:
                                s['type'] = 'classified';
                                break;
                        }
                        that.afterFirstStep(s.type);
                        wx.setStorageSync('dataPost', s)
                    }
                });
            } else {
                that.afterFirstStep(s.type);
                wx.setStorageSync('dataPost', s)
            }
        }
    },

    afterFirstStep: function(val) {
        var that = this;
        var action = 'main';

        switch (val) {
            case 'place':
                wx.navigateTo({
                    url: 'place1',
                })
                break;
            case 'event':
                wx.navigateTo({
                    url: 'event1',
                })
                break;
            case 'review': //review
                wx.navigateTo({
                    url: 'review1',
                })
                break;
            case 'classified':
                wx.navigateTo({
                    url: 'classified1',
                })
                break;
        }
    },

    //add picture to the librairie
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
                wx.setStorageSync('images', that.data.images);
            }
        })
    },

    //display or delete the picture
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
                    wx.setStorageSync('images', that.data.images);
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

        var s = wx.getStorageSync('dataPost')
        wx.setStorageSync('dataPost', {});

        if (typeof options.type != 'undefined') {
            s.type = options.type
            wx.setStorageSync('dataPost', s);
        }

        user.getUser(function(userData) {
            that.setData({
                user: userData
            });
            if (userData.nickName == 'nouser') {
                wx.showModal({
                    title: 'Not logged',
                    content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
                    confirmText: "Ok",
                    cancelText: "No",
                    success: function(res) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '../account/account'
                            })
                        }
                    }
                })
            } else if (userData.account == 'noregistered') {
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
            } else if (userData.account == 'registered') {
                that.setData({
                    user: userData,
                });
            }
            wx.hideLoading();
            wx.hideNavigationBarLoading();
        });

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
    onHide: function() {},

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {
        user.login();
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