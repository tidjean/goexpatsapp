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
    comment: '',
    nickName: "",
    code: ""
  },
  formSubmit: function (e) {
    var that = this;
    var data = {};
    if (e.detail.value.title == '' || e.detail.value.comment == '') {
      wx.showModal({ title: 'Error', content: 'Please fill up title and review.', success: function (res) { }, showCancel: false, confirmText: 'Ok' })
    } else {
      wx.login({
        success: function (resU) {
          data.title = e.detail.value.title;
          data.environment = e.detail.value.environment;
          data.quality = e.detail.value.quality;
          data.service = e.detail.value.service;
          data.expatready = e.detail.value.expatready;
          data.price = e.detail.value.price;
          data.comment = e.detail.value.comment;
          data.contact = e.detail.value.contact;
          data.place_id = that.data.place_id;
          if (that.data.nickName == '') {
            data.alias = e.detail.value.alias;
          } else {
            data.alias = that.data.nickName;
          }
          data.code = resU.code;

          wx.showLoading({ title: 'Loading ....' });
          var send = function (dataPost) {
            wx.request({
              url: 'https://www.tianjinexpats.com/api2.php?object=place&action=postReview',
              method: 'POST',
              data: dataPost,
              success: function (res) {
                wx.hideLoading();
                wx.showModal({
                  title: 'Thank you', content: 'Your reviews will be approved by our admins.', success: function (res) {
                    wx.redirectTo({
                      url: '/pages/places/place?id=' + that.data.place_id
                    });
                  }, showCancel: false, confirmText: 'Ok'
                });
              }
            });
          };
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
    wx.showLoading({
      title: 'Loading',
    });
    that.setData({
      place_id: options.id,
    });
    wx.login({
      success: function (resL) {
        wx.getUserInfo({
          success: function (res) {
            that.setData({
              code: resL.code
            });
            var data = {
              code: resL.code,
            };
            //check if the user exist in joomla
            wx.request({
              url: 'https://www.tianjinexpats.com/api2.php?object=user&action=get',
              method: 'POST',
              data: data,
              success: function (res2) {
                //user doesnt not exist
                if (res2.data.success !== true) {
                  that.setData({
                    nickName: ''
                  });
                  wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
                    confirmText: "Ok",
                    cancelText: "No",
                    success: function (res) {
                      if (res.confirm) {
                        wx.redirectTo({
                          url: '../account/account'
                        })
                      }
                    }
                  })
                } else {
                  that.setData({
                    nickName: res2.data.obj.name,
                  });
                }
                wx.hideLoading();
              },
              fail: function () {
                wx.hideLoading();
              }
            })
          },
          fail: function (res) {
            wx.hideLoading();
            that.setData({
              nickName: ''
            });
            wx.showModal({
              title: 'Not logged',
              content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
              confirmText: "Ok",
              cancelText: "No",
              success: function (res) {
                if (res.confirm) {
                  wx.openSetting({
                    complete: function () {
                      wx.openSetting({
                        complete: function () {
                          wx.redirectTo({
                            url: '../index/index'
                          })
                        }
                      });
                    }
                  });
                }
              }
            })
          }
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