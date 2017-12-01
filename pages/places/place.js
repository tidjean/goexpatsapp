// article.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    place: {},
    markers:[],
    desc_active: '',
    infos_active: 'active',
    desc_active: '',
    desc_active:'',
    currentTab: 'infos',
    gal: {}
  },
  goGroup: function () {
    wx.redirectTo({
      url: '../page/artipagecle?id=3156'
    })
  },
  goShares: function () {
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
  showmap: function (){
    var that = this;
    wx.openLocation({
        latitude: parseFloat(that.data.place.jr_latitude), 
        longitude: parseFloat(that.data.place.jr_longitude),
        scale: 28,
        name: that.data.place.jr_englishname ,
        address: that.data.place.jr_localaddress
        });
  },
  makecall: function() {
    wx.makePhoneCall({
      phoneNumber: this.data.place.jr_telephone
    });
  },
  copyMail: function () {
    wx.setClipboardData({
      data: this.data.place.jr_email,
    });
    wx.showToast({ title: 'Copy email into clipboard.', icon: 'success', duration: 2000 })
  },
  copyWechat: function () {
    wx.setClipboardData({
      data: this.data.place.jr_wechat,
    });
    wx.showToast({ title: 'Copy wechat into clipboard.', icon: 'success', duration: 2000 })
  },
  openUrl: function() {
    wx.setClipboardData({
      data: this.data.place.jr_websiteurl,
    });
    wx.showToast({ title: 'Copy URL into clipboard.', icon: 'success', duration: 2000 })
  },
  showPicture: function (){
    var urls = [];
    this.data.place.pictures.forEach(function(e, i){
      urls.push("http://www.tianjinexpats.com/media/reviews/photos/" + e);
    });
    wx.previewImage({
      current: '', // 当前显示图片的http链接
       urls: urls // 需要预览的图片http链接列表 
      }) 
  },
  tab: function(event) {
    this.setData({
      currentTab: event.currentTarget.dataset.tab
    });
  },
  gotoEvent: function (event) {
    wx.navigateTo({
      url: '../events/event?id=' + event.currentTarget.dataset.id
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
    console.log('id:::', options.id);
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?action=place&id=' + options.id,
      success: function (res) {
        that.setData({
          place: res.data.obj,
        });
        that.data.markers.push({
          longitude: res.data.obj.jr_longitude,
          latitude: res.data.obj.jr_latitude
        });
        that.setData({
          markers: that.data.markers,
        });
        wx.hideLoading();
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

  onShareAppMessage: function () {
    return {
      title: this.data.place.title, path: '/pages/places/place?id=' + this.data.place.id,
      success: function (res) { },
      fail: function (res) { }
    }
  }
})