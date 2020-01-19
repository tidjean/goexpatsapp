var user = require('../../services/user.js');
var app = getApp();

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
            mask: true
        });

        that.setData({
            urlApi: app.globalData.urlApi
        });

        that.setData({
            place_id: options.id,
        });

        user.getUser(function (userData){
            if (userData) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                if (userData.account != 'registered') {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                    wx.showModal({
                        title: 'Account does not exist',
                        content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
                        confirmText: "Ok",
                        cancelText: "No",
                        success: function (res) {
                            if (res.confirm) {
                                wx.navigateTo({
                                    url: '../account/account'
                                })
                            }
                        }
                    })
                } else {
                    that.setData({
                        user: userData
                    });
                }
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