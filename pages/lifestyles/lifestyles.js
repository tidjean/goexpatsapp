// pages/lifestyles/lifestyles.js

Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 1,
        lifestyle: [],
    },
    goToLifestyle: function(event) {
        wx.navigateTo({
            url: '../page/article?id=' + event.currentTarget.dataset.id
        })
    },
    goTo: function(event) {
        wx.redirectTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    GotoAddress: function(event) {
        var where = event.currentTarget.dataset.where;
        if (where == 'home') {
            where = 'index';
        }
        wx.redirectTo({
            url: '../' + where + '/' + where
        });
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.showNavigationBarLoading();
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=content&action=lifestyle&page=0',
            success: function(res) {
                that.setData({
                    lifestyle: res.data.obj,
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
    onReachBottom: function(event) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=content&action=lifestyle&page=' +
                that.data.page,
            success: function(res) {
                that.setData({
                    page: that.data.page + 1,
                });
                if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        lifestyle: that.data.lifestyle.concat(res.data.obj),
                    });
                }
                wx.hideLoading();
            }
        });

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {
        return {
            title: 'Lifestyles',
            path: '/pages/lifestyles/lifestyles',
            success: function(res) {},
            fail: function(res) {}
        }
    }
})