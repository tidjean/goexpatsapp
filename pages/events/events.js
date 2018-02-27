// events.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    events: [],
    gal: {}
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
  goto: function (event) {
    wx.navigateTo({
      url: '../events/event?id=' + event.currentTarget.dataset.id
    })
  },
  goTo: function (event) {
    wx.navigateTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  GotoAddress: function (event) {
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
  onLoad: function (options) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=events',
      success: function (res) {
        that.setData({
          events: res.data.obj,
        });
        wx.hideLoading();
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
  onReachBottom: function () {
  
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    return {
      title: 'Tianjin expats - Events', path: '/pages/events/events',
      success: function (res) { },
      fail: function (res) { }
    }
  }
})