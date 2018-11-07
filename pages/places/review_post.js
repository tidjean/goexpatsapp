// pages/places/review_post.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        place_id: 0,
        user: {}
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.hideShareMenu();
        wx.showLoading({
            title: 'Loading',
        });
        that.setData({
            place_id: options.id,
        });
        wx.login({
            success: function(resL) {
                wx.getUserInfo({
                    success: function(res) {
                        that.setData({
                            code: resL.code
                        });
                        var data = {
                            code: resL.code,
                        };
                        //check if the user exist in joomla
                        wx.request({
                            url: 'https://tianjin.goexpats.com/api.php?object=user&action=get',
                            method: 'POST',
                            data: data,
                            success: function(res2) {
                                //user doesnt not exist
                                if (res2.data.success !== true) {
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
                                    res2.data.obj.name = encodeURI(res2.data.obj.name);
                                    that.setData({
                                        uid: res2.data.obj.uid,
                                        user: res2.data.obj
                                    });
                                }
                                wx.hideLoading();
                            },
                            fail: function() {
                                wx.hideLoading();
                            }
                        })
                    },
                    fail: function(res) {
                        wx.hideLoading();
                        that.setData({
                            nickName: '',
                            user: {
                                username: 'undefined',
                                uid: 1,
                                wechatId: 'undefined'
                            }
                        });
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