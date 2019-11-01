// pages/articles/article.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        article: {},
    },

    postReview: function() {
        wx.navigateTo({
            url: '../places/review_post?id=' + this.data.article.id
        });
    },
    edit: function() {
        var that = this;
        wx.navigateTo({
            url: '../page/edit?id=' + that.data.article.id
        })
    },
    delete: function() {
        var that = this;
        wx.showModal({
            title: 'confirm',
            content: 'Are you sure you want to delete this content?',
            showCancel: true,
            cancelText: 'No',
            confirmText: 'Yes',
            success: function(res) {
                if (res.confirm) {
                    wx.request({
                        url: app.globalData.urlApi + 'api.php?object=content&action=remove&id=' + that.data.article.id,
                        success: function(res) {
                            wx.showToast({
                                title: 'Success',
                                icon: 'success',
                                image: '',
                                duration: 2000,
                                mask: true,
                                success: function(res) {
                                    wx.reLaunch({
                                        url: '/pages/index/index',
                                    })
                                },
                            })
                        },
                    })
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    getarticle: function(id, code) {
        var that = this;
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=article&action=get&id=' + id + '&code=' + code,
            success: function(res) {
                res.data.obj.id = id;
                that.setData({
                    article: res.data.obj,
                });
                wx.hideLoading();
            }
        });
    },
    showPicture: function() {
        var urls = [];
        this.data.article.pictures.forEach(function(e, i) {
            urls.push(e);
        });
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    openDesc: function() {
        var that = this;
        wx.navigateTo({
            url: '../page/description?id=' + this.data.article.id
        })
    },
    goWechatDesc: function() {
        var url = encodeURIComponent(this.data.article.readmoreWechat);
        wx.navigateTo({
            url: '../page/iframe?url=' + url
        })
    },
    manage() {
        var that = this;
        wx.showActionSheet({
            itemList: ['Manage Pictures', 'Edit', 'Remove'],
            success: function(res) {
                switch (res.tapIndex) {
                    case 0:
                        wx.navigateTo({
                            url: '/pages/gallery/gallery?id=' + that.data.article.id,
                        });
                        break;
                    case 1:
                        that.edit();
                        break;
                    case 2:
                        that.delette();
                        break;
                }
            }
        });
    },

    like() {
        var that = this;
        var userData = user.getUser();

        if (userData.uid < 2) {
            wx.showModal({
                title: 'Account does not exist',
                content: 'Please create an account to access your wallet.',
                confirmText: "Ok",
                showCancel: false,
                success: function(res) {
                    if (res.confirm) {
                        wx.redirectTo({
                            url: '../account/account'
                        })
                    }
                }
            })
        } else {
            wx.showLoading({
                title: 'Loading ....',
                mask: true
            });
            wx.showNavigationBarLoading();
            var userData = user.getUser();
            wx.request({
                url: app.globalData.urlApi + 'api.php?object=article&action=like&id=' + this.data.article.id + '&code=' + userData.wechatId,
                success: function(res) {
                    var tmp = that.data.article;
                    tmp.like = !(tmp.like);
                    that.setData({
                        article: tmp
                    });

                    wx.showToast({
                        title: 'Success',
                        duration: 2000,
                        mask: true,
                    })
                },
                complete: function(res) {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                },
            })
        }
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        console.log('id:::', options.id);

        var userData = user.getUser('/pages/arts/art?id=' + options.id);
        if (userData) {
            that.setData({
                user: userData
            });
            that.getarticle(options.id, userData.wechatId);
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
        return {
            title: this.data.article.title,
            imageUrl: this.data.article.pictures[0],
            success: function(res) {},
            fail: function(res) {}
        }
    }
})