// pages/classifieds/post.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    type: ['Appartment for rent', 'Friendship, language, sports partners', 'Looking for a job', 'Offering a job', 'Roomate corner', 'Second hand sales'],
    district: ['Beichen', 'Binhai Tanggu TEDA', 'Country Side', 'Delivery Online', 'Dongli', 'Hebei', 'Hedong', 'Heping', 'Hexi', 'Hongqiao', 'Jinan', 'Nankai', 'Other cities', 'Xiqing'],
    indexDistric: 0,
    indexType: 0
  
  },
  formSubmit: function (e) {
    wx.request({
      url: 'http://127.0.0.1:8888/api.php?action=post_classified'
    }),
    console.log('form : ', e.detail.value)
  },
  formReset: function () {
    console.log('Form reset')
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
  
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
  
  }, 
  selectDistrict: function (e) {
  // Set indexDistric
    this.setData({
      indexDistric: e.detail.value
    });
  }, 
  selectType: function (e) {
    // Set indexTye
    this.setData({
      indexType: e.detail.value
    });
  }, 
})