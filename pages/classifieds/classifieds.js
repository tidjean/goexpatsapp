// pages/classifieds/classifieds.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 1,
        classifieds: [],
        typeC: '',
        title: '',
    },

    goGroup: function() {
        wx.redirectTo({
            url: '../page/page?id=3156'
        })
    },

    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    goToClassified: function(event) { // Article's details
        wx.navigateTo({
            url: '../classifieds/classified?id=' + event.currentTarget.dataset.id
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        var title = "";
        switch (options.type) {
            case 'job-offer':
                title = "Jobs";
                break;
            case 'roomate':
                title = "Roomates";
                break;
            case 'second-hand-sales':
                title = "Ebay";
                break;
            case 'friendship-language-sports-partner':
                title = "Personals";
                break;
        }
        that.setData({
            typeC: options.type,
            title: title
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=classified&action=getAll&page=0&type=' + that.data.typeC,
            success: function(res) {
                that.setData({
                    classifieds: res.data.obj,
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
     * Pagination
     */
    onReachBottom: function() {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.showNavigationBarLoading();
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?action=classifieds&page=' +
                that.data.page + '&type=' + that.data.typeC,
            success: function(res) {
                that.setData({
                    page: that.data.page + 1,
                });
                if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        classifieds: that.data.classifieds.concat(res.data.obj),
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
            title: 'Classifieds - ' + this.data.title,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})