//index.js
//获取应用实例
var app = getApp()
Page({
  data: {
    feed: {},
    gal: {}
  },
  //事件处理函数
  goGroup: function () {
    wx.navigateTo({
      url: '../page/artipagecle?id=3156'
    })
  },
  goShares: function () {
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
  goFeed:function (event) {
    switch(event.currentTarget.dataset.type) {
      case 'event':
        wx.navigateTo({
          url: '../events/event?id=' + event.currentTarget.dataset.id
        })
        break;
      case 'place':
        wx.navigateTo({
          url: '../places/place?id=' + event.currentTarget.dataset.id
        })
        break;
    }
  },
  onLoad: function () {
    var that = this;
    wx.showShareMenu({ withShareTicket: true });
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?action=feed',
      success: function (res) {
        that.setData({
          feed: res.data.obj
        });
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=ad',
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
      title: 'Tianjin expats', path: '/pages/index/index',
      success: function (res) { },
      fail: function (res) { }
    }
  }
})
