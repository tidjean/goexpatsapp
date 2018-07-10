Page({

  /**
   * 页面的初始数据
   */
  data: {
    event: {},
    gal: {},
    markers: [],
    currentTab: 'infos'
  },
  goTo: function (event) {
    wx.redirectTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  gotoPlace: function (event) {
    wx.navigateTo({
      url: '../places/place?id=' + this.data.event.location.id
    })
  },
  tab: function (event) {
    this.setData({
      currentTab: event.currentTarget.dataset.tab
    });
  },
  postReview: function () {
    wx.navigateTo({
      url: '../places/review_post?id=' + this.data.event.id
    });
  },
  showPicture: function () {
    var urls = [];
    this.data.event.pictures.forEach(function (e, i) {
      urls.push("https://www.tianjinexpats.com/media/reviews/photos/" + e);
    });
    wx.previewImage({
      current: '', // 当前显示图片的http链接
      urls: urls // 需要预览的图片http链接列表 
    })
  },
  makecall: function () {
    wx.makePhoneCall({
      phoneNumber: this.data.event.contact_tel
    });
  },
  copyMail: function () {
    wx.setClipboardData({
      data: this.data.event.contact_email,
    });
    wx.showToast({ title: 'Copied.', icon: 'success', duration: 2000 })
  },
  copyWechat: function () {
    wx.setClipboardData({
      data: this.data.event.contact_wechat,
    });
    wx.showToast({ title: 'Copied.', icon: 'success', duration: 2000 })
  },
  openUrl: function () {
    wx.setClipboardData({
      data: this.data.event.contact_we,
    });
    wx.showToast({ title: 'Copied.', icon: 'success', duration: 2000 })
  },
  showmap: function () {
    var that = this;
    wx.openLocation({
      latitude: parseFloat(that.data.event.location.jr_latitude),
      longitude: parseFloat(that.data.event.location.jr_longitude),
      scale: 28,
      name: that.data.event.location.name,
      address: that.data.event.location.address
    });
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
  goDesc: function () {
    wx.redirectTo({
      url: '../page/description?id=' + this.data.event.id
    })
  },
  showmap: function () {
    var that = this;
    wx.openLocation({
      latitude: parseFloat(that.data.event.location.jr_latitude),
      longitude: parseFloat(that.data.event.location.jr_longitude),
      scale: 28,
      name: that.data.event.location.name,
      address: that.data.event.location.address
    });
  },
  moment:function() {
    wx.navigateTo({
      url: '../moment/moment?id=' + this.data.event.id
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
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=event&action=get&id=' + options.id,
      success: function (res) {
        var markers = [];
        markers.push({
          longitude: res.data.obj.jr_longitude,
          latitude: res.data.obj.jr_latitude
        });
        that.setData({
          event: res.data.obj,
          markers: markers,
        });
        wx.hideLoading();
        wx.hideNavigationBarLoading();
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=gallery&action=get',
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
      title: this.data.event.title, path: '/pages/events/event?id=' + this.data.event.id,
      success: function (res) { },
      fail: function (res) { }
    }
  }
})