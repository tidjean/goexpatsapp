// pages/tickets/ticket.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    ticket: {
      id: 11,
      name: 'ticket1',
      status: 'Expired',
      nb_use: '1'
    }
  },
  showQr: function () {
    var urls = [];
        urls.push(this.data.ticket.qrcode);
        wx.previewImage({
          current: '', // 当前显示图片的http链接
          urls: urls,
        })
  },
  goPlace: function(event) {
    wx.navigateTo({
      url: '../places/place?id=' + event.currentTarget.dataset.id
    })
  },
  goEvent: function(event) {
    wx.navigateTo({
      url: '../events/event?id=' + event.currentTarget.dataset.id
    })
  },
   /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('id:::', options.id);
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.showNavigationBarLoading();
    var ticket = {};

    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=ticket&action=get&id=' + options.id,
      success: function (res) {
        ticket = res.data.obj;
        wx.request({
          url: 'https://www.tianjinexpats.com/api.php?object=ticket&action=generateQr&id=' + options.id,
          method: 'GET',
          success: function(res) {
            console.log('image', res.data);
            ticket.qrcode = res.data.url;
            that.setData({
              ticket: ticket,
            });
          },
          fail: function(res) {},
          complete: function(res) {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
          },
        })
      }
    });
    // wx.request({
    //   url: 'https://www.tianjinexpats.com/api.php?object=gallery&action=get',
    //   success: function (res) {
    //     that.setData({
    //       gal: res.data.obj
    //     });
    //   }
    // })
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