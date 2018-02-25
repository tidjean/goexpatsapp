// pages/places/review_post.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    place_id: 0,
    title: '',
    environment: 1,
    quality: 1,
    service: 1,
    price: 1,
    expatready: 1,
    comment: ''
  },
  formSubmit: function (e) {
    var that = this;
    var data = {};
    if (e.detail.value.title == '' || e.detail.value.comment == '') {
      wx.showModal({ title: 'Error', content: 'Please fill up title and review.', success: function (res) { }, showCancel: false, confirmText: 'Ok' })
    } else {
      data.title = e.detail.value.title;
      data.environment = e.detail.value.environment;
      data.quality = e.detail.value.quality;
      data.service = e.detail.value.service;
      data.expatready = e.detail.value.expatready;
      data.price = e.detail.value.price;
      data.comment = e.detail.value.comment;
      data.place_id = that.data.place_id;
      wx.showLoading({ title: 'Loading ....' });
      var send = function (dataPost) {
        wx.request({
          url: 'https://www.tianjinexpats.com/api.php?action=post_review',
          method: 'POST',
          data: dataPost,
          success: function (res) {
            wx.hideLoading();
            wx.showModal({
              title: 'Thank you', content: 'Your reviews will be approved by our admins.', success: function (res) {
                wx.redirectTo({
                  url: '/pages/places/place?id=' + that.data.place_id
                })
              }, showCancel: false, confirmText: 'Ok'
            });
          }
        });
      };
      wx.getUserInfo({
        success: function (res) {
          console.log(res.userInfo);
          data.alias = res.userInfo.nickName;
          send(data);
        },
        fail: function (res) {
          console.log(res.userInfo);
          data.alias = res.userInfo.nickName;
          send(data);
        }
      });
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    that.setData({
      place_id: options.id,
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