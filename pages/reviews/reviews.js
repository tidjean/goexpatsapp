// reviews.js
var app = getApp();
var user = require('../../services/user.js');

Page({

    /**
     * 页面的初始数据
     */
    data: {
        reviews: [],
        gal: {}
    },
    goto: function(event) {
        console.log(event)
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    addReview: function () {
        wx.navigateTo({
            url: '/pages/addListing/addListing?type=review'
        })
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
        wx.showNavigationBarLoading();

        console.log('tstart')
        // user.tracking(user.getUser(), '/page/reviews/review');

        app.callApi({
            url: app.globalData.urlApi + 'api.php?object=place&action=getAllReviews',
            success: function(res) {
                that.setData({
                    reviews: res.data.obj,
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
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
        return {
            title: 'Reviews',
            path: '/pages/reviews/reviews',
            success: function(res) {},
            fail: function(res) {}
        }
    }
})