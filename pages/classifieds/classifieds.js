// pages/classifieds/classifieds.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 1,
        classifieds3: [],
        classifieds: [],
        typeC: '',
        title: '',
    },

    goGroup: function() {
        wx.navigateTo({
            url: '../page/page?id=3156'
        })
    },

    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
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
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        var userData = user.getUser('/pages/classifieds/classifieds');
        this.setData({
            user: userData
        });

        var title = "";
        switch (options.type) {
            case 'job-offer':
                title = "Jobs";
                break;
            case 'roomate':
                title = "Roommates";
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
            url: app.globalData.urlApi + 'api.php?object=classified&action=getAll&page=0&type=' + that.data.typeC,
            success: function(res) {
                var c3 = [];
                var call = [];
                for (var i = 0; i < res.data.obj.length; i++) {
                    if (i < 3) {
                        c3.push(res.data.obj[i]);
                    } else {
                        call.push(res.data.obj[i]);
                    }
                }
                that.setData({
                    classifieds: call,
                    classifieds3: c3
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=gallery&action=get',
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
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=classified&action=getAll&page=' +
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