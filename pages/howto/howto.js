// pages/howto/howto.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    page: 1,

  },
  goGroup: function () {
    wx.navigateTo({
      url: '../page/artipagecle?id=3156'
    })
  },
  goConnects: function () {
    wx.navigateTo({
      url: '../page/page?id=3193'
    })
  },
  goPlaces: function (event) {
    wx.navigateTo({
      url: '../places/places'
    })
  },
  goEvents: function (event) {
    wx.navigateTo({
      url: '../events/events'
    })
  },
  goReviews: function (event) {
    wx.navigateTo({
      url: '../reviews/reviews'
    })
  },
  goTickets: function (event) {
    wx.navigateTo({
      url: '../tickets/tikets'
    })
  },
  goBusiness: function (event) {
    wx.navigateTo({
      url: '../business/business'
    });
  },
  goCommunity: function (event) {
    wx.navigateTo({
      url: '../community/community'
    });
  },
  goHowto: function (event) {
    wx.navigateTo({
      url: '../howto/howto'
    });
  },
  goInquiries: function (event) {
    wx.navigateTo({
      url: '../inquiries/inquiries'
    });
  },
  goLifestyles: function (event) {
    wx.navigateTo({
      url: '../lifestyles/lifestyles'
    });
  },
  goTo: function (event) {
    wx.navigateTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  goToHowto: function (event) {
    wx.navigateTo({
      url: '../page/description?id=' + event.currentTarget.dataset.id
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    wx.showConnectMenu({ withConnectTicket: true });
    wx.getUserInfo();
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=howto&page=0',
      success: function (res) {
        that.setData({
          howto: res.data.obj
        });
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=gallery',
      success: function (res) {
        that.setData({
          gal: res.data.obj
        });
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function (event) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=howto&page=' +
      that.data.page,
      success: function (res) {
        that.setData({
          page: that.data.page + 1,
        });
        if (typeof res.data.obj != null && res.data.obj != null) {
          that.setData({
            howto: that.data.howto.concat(res.data.obj),
          });
        }
        wx.hideLoading();
      }
    });
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: 'Tianjin expats - Howto', path: '/pages/howto/howto',
      success: function (res) { },
      fail: function (res) { }
    }
  }
})