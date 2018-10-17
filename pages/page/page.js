// article.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        article: {},
        gal: {}
    },
    goGroup: function() {
        wx.redirectTo({
            url: '../page/artipagecle?id=3156'
        })
    },
    goConnects: function() {
        wx.redirectTo({
            url: '../page/page?id=3193'
        })
    },
    goPlaces: function(event) {
        wx.redirectTo({
            url: '../places/places'
        })
    },
    goEvents: function(event) {
        wx.redirectTo({
            url: '../events/events'
        })
    },
    goReviews: function(event) {
        wx.redirectTo({
            url: '../reviews/reviews'
        })
    },
    goTickets: function(event) {
        wx.redirectTo({
            url: '../tickets/tikets'
        })
    },
    goTo: function(event) {
        wx.redirectTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        console.log('id:::', options.id);
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=content&action=getArticle&id=' + options.id,
            success: function(res) {
                that.setData({
                    article: res.data.obj,
                });
                wx.hideLoading();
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
            path: '/pages/articles/article?id=' + this.data.article.id,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})