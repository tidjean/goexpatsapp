// reviews.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        reviews: [],
        gal: {}
    },
    goto: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.showNavigationBarLoading();
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=place&action=getAllReviews',
            success: function(res) {
                that.setData({
                    reviews: res.data.obj,
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        })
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