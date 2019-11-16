// pages/arts/arts.js
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 1,
        arts3: [],
        arts: [],
        typeArt: ['business', 'howto', 'community', 'lifestyle'],
        typeIndex: 0
    },
    changeType: function(event) {
        wx.navigateTo({
            url: '../arts/arts?type=' + event.currentTarget.dataset.tab,
            success: function(res) {},
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    goToarts: function(event) {
        wx.navigateTo({
            url: '../page/article?id=' + event.currentTarget.dataset.id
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
        this.setData({
            typeIndex: options.type
        });

        wx.showNavigationBarLoading();
        app.callApi({
            url: app.globalData.urlApi + 'api.php?object=content&action=' + that.data.typeArt[that.data.typeIndex] + '&page=0',
            success: function(res) {
                var arts3 = [];
                var arts = [];
                for (var i = 0; i < res.data.obj.length; i++) {
                    if (i < 3) {
                        arts3.push(res.data.obj[i]);
                    } else {
                        arts.push(res.data.obj[i]);
                    }
                }
                that.setData({
                    arts3: arts3,
                    arts: arts
                });
                console.log(that.data);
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
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=' + that.data.typeArt[that.data.typeIndex] + '&page=' +
                that.data.page,
            success: function(res) {
                that.setData({
                    page: that.data.page + 1,
                });
                if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        arts: that.data.arts.concat(res.data.obj),
                    });
                }
                wx.hideLoading();
            }
        });

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {}
})