// pages/classifieds/classified.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    classified: {}
  },
  goGroup: function () {
    wx.redirectTo({
      url: '../page/artipagecle?id=3156'
    })
  },
  goConnects: function () {
    wx.redirectTo({
      url: '../page/page?id=3193'
    })
  },
  goPlaces: function (event) {
    wx.redirectTo({
      url: '../places/places'
    })
  },
  goEvents: function (event) {
    wx.redirectTo({
      url: '../events/events'
    })
  },
  goReviews: function (event) {
    wx.redirectTo({
      url: '../reviews/reviews'
    })
  },
  goTickets: function (event) {
    wx.redirectTo({
      url: '../tickets/tikets'
    })
  },
  copyMail: function () {
    wx.setClipboardData({
      data: this.data.classified.email,
    });
    wx.showToast({ title: 'Copy email into clipboard.', icon: 'success', duration: 2000 })
  },
  copyWechat: function () {
    wx.setClipboardData({
      data: this.data.classified.wechat,
    });
    wx.showToast({ title: 'Copy wechat into clipboard.', icon: 'success', duration: 2000 })
  },
  openUrl: function () {
    wx.setClipboardData({
      data: this.data.classified.web,
    });
    wx.showToast({ title: 'Copy URL into clipboard.', icon: 'success', duration: 2000 })
  },
  makecall: function () {
    wx.makePhoneCall({
      phoneNumber: this.data.classified.tel
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=classified&id=' + options.id,
      success: function (res) {
        that.setData({
          classified: res.data.obj,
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
    });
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

  }
})