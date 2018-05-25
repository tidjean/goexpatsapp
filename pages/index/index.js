//index.js
//获取应用实例
var app = getApp()
Page({
  data: {
    feed: {},
    gal: {}
  },
  goTo: function (event) {
    wx.redirectTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  //事件处理函数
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
  goFeed: function (event) {
    switch (event.currentTarget.dataset.type) {
      case 'event':
        wx.redirectTo({
          url: '../events/event?id=' + event.currentTarget.dataset.id
        })
        break;
      case 'place':
        wx.redirectTo({
          url: '../places/place?id=' + event.currentTarget.dataset.id
        })
        break;
    }
  },
  onLoad: function () {
    var that = this;
    // wx.showConnectMenu({ withConnectTicket: true });
    wx.getUserInfo();
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=feed&action=get',
      success: function (res) {
        that.setData({
          feed: res.data.obj
        });
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=gallery&action=get',
      success: function (res) {
        that.setData({
          gal: res.data.obj
        });
      }
    })
  },
  /**
 * 用户点击右上角分享
 */
  onShareAppMessage: function () {
    return {
      title: 'Home', path: '/pages/index/index',
      success: function (res) { },
      fail: function (res) { }
    }
  }
})
