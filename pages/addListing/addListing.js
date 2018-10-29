// pages/addListing/addListing.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {}
    },
    addPlace: function() {
        wx.navigateTo({
            url: '../page/post_listing?openid=' + this.data.user.wechatId + '&dest=add-place&uid=' + this.data.user.uid
        })
    },
    addEvent: function() {
        wx.navigateTo({
            url: '../page/post_listing?openid=' + this.data.user.wechatId + '&dest=add-event&uid=' + this.data.user.uid
        })
    },
    addClassified: function() {
        wx.navigateTo({
            url: '../page/post_listing?openid=' + this.data.user.wechatId + '&dest=add-ads&uid=' + this.data.user.uid
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading',
        });
        wx.login({
            success: function(resL) {
                wx.getUserInfo({
                    success: function(res) {
                        that.setData({
                            code: resL.code
                        });

                        //check if the user exist in joomla
                        var data = {
                            code: resL.code,
                        };
                        wx.request({
                            url: 'https://tianjin.goexpats.com/api.php?object=user&action=get',
                            method: 'POST',
                            data: data,
                            success: function(res2) {
                                var tmp = [];
                                if (res2.data.success === true) {
                                    that.setData({
                                        user: res2.data.obj,
                                    });
                                } else {
                                    //user doesnt not exist
                                    that.setData({
                                        nickName: '',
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
                                }
                                wx.hideLoading();
                                wx.hideNavigationBarLoading();
                            },
                            fail: function() {
                                wx.hideLoading();
                                wx.hideNavigationBarLoading();
                            }
                        })
                    },
                    fail: function(res) {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();
                        that.setData({
                            nickName: ''
                        });
                        wx.showModal({
                            title: 'Not logged',
                            content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
                            confirmText: "Ok",
                            cancelText: "No",
                            success: function(res) {
                                if (res.confirm) {
                                    wx.openSetting({
                                        complete: function() {
                                            wx.reLaunch({
                                                url: '../index/index'
                                            })
                                        }
                                    });
                                }
                            }
                        })
                    }
                });
            }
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