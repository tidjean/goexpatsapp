// tikets.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    tickets: [
      {
        id: 11,
        name: 'ticket1',
        status: 'Expired',
        nb_use: '1'
      },
      {
        id: 12,
        name: 'ticket2',
        status: 'Available',
        nb_use: '3'
      }
    ]
  },
  goTicket: function (event) {
    wx.navigateTo({
      url: '../tickets/ticket?id=' + event.currentTarget.dataset.id
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    wx.showLoading({
      title: 'Loading',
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
              url: 'https://www.tianjinexpats.com/api.php?object=user&action=get',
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
                    content: 'Please create an account. You must have an accout to access to your tickets.',
                    confirmText: "Ok",
                    showCancel: false,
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
              content: 'Please allow us to get your wechat nickname and create account. You must have an accout to access to your tickets.',
              confirmText: "Ok",
              showCancel: false,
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