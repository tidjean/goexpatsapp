// pages/classifieds/post.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    typeclasSent: [],
    typeclas:[],
    district: [],
    indexDistric: 0,
    indexTypeclas: 0,
    districtSent: []


  },
  formSubmit: function (e) {
    var data = {};
    data.name = e.detail.value.name;
    data.wechat = e.detail.value.wechat;
    data.telephone = e.detail.value.telephone;
    data.email = e.detail.value.email;
    data.title = e.detail.value.title;
    data.type = this.data.typeclasSent[e.detail.value.type];
    data.description = e.detail.value.description;
    data.vip = e.detail.value.vip;
    data.district = this.data.districtSent[e.detail.value.district];
    console.log(this.data.typeclasSent[e.detail.value.type])
    var send = function (dataPost) {
      var that = this;
      wx.request({
        url: 'https://www.tianjinexpats.com/api.php?action=post_classified',
        method: 'POST',
        data: dataPost,
        success: function (res) {
          //console.log('data' + dataPost),
          wx.hideLoading();
         /* wx.showModal({
            title: 'Thank you', content: 'Your post will be approved by our admins.',
            success:
            wx.redirectTo({
              url: '/pages/index/index'
            }),
            showCancel: false, confirmText: 'Ok'
          });*/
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
  },
  formReset: function () {
    console.log('Form reset')
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=init',
      success: function (res) {
        //console.log('type : ' + res.data.typeclas),
        //console.log(that.data.district),
        that.setData({
          districtSent: res.data.obj,
          district: that.proper(res.data.obj),
          typeclas: that.proper(res.data.typeclas),
          typeclasSent: res.data.typeclas
        })
          //delete that.data.district[0]; //MOCHE
        //delete that.data.typeclas[0]; //MOCHE
       
        console.log(that.data.typeclasSent);
      }
    });
  },

  proper: function (str) {
    var array = []
    //console.log(str);
    str.forEach(function (entry) {
      entry = entry.charAt(1).toUpperCase() + entry.slice(2); // Uppercase
      entry = entry.substring(0, entry.length - 1); // Formate
      //console.log(entry);
      array.push(entry);
    });

    //console.log(array);
    return array;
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
    // Set indexType
    this.setData({
      indexTypeclas: e.detail.value
    });
  },
})