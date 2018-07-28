// pages/account/account.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    user: {},
    action: 'loading',
    id: '',
    edit: true
  },

  formSubmit: function(e) {
    var that = this;
    wx.showLoading({
      title: 'Loading ....',
    });
    wx.showNavigationBarLoading();
    var that = this;
    wx.login({
      success: function(resU) {
        var data = {
          id: that.data.user.uid,
          password: e.detail.value.password,
          email: e.detail.value.email,
          name: e.detail.value.name,
          code: resU.code
        };

        wx.request({
          url: 'https://www.tianjinexpats.com/api.php?object=user&action=save',
          method: 'POST',
          data: data,
          success: function(res) {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            if (res.data.success == true) {
              wx.showToast({
                title: 'Saved!',
                icon: 'success',
                duration: 2000
              });
            } else {
              wx.showModal({
                title: "Error",
                content: res.data.message,
                confirmText: "Ok",
                showCancel: false
              });
            }
          },
          fail: function() {
            wx.hideLoading();
          }
        });
      }
    });
  },

  openSettings: function() {
    wx.openSetting({
      complete: function() {
        wx.reLaunch({
          url: '../index/index'
        })
      }
    });
  },
  showEditName: function() {
    if (this.data.edit) {
      wx.showModal({
        title: 'Change name',
        content: 'You can change only once your name, be sure before edit',
        confirmText: 'Ok',
        showCancel:false
      })
      this.setData({
        edit: false
      })
    } 
  },
  editName: function () {
    wx.showModal({
      title: "Sorry",
      content: "You cannot change name from the app, please contact the support if needed.",
      confirmText: "Ok",
      showCancel: false
    });
  },
  editLogin: function() {
    wx.showModal({
      title: "Sorry",
      content: "This is your unique and permanent ID, you can use this ID and password to login to www.tianjinexpats.com",
      confirmText: "Ok",
      showCancel: false
    });
  },
  linkAccount: function(e) {
    var that = this;
    var data = {
      name: e.detail.value.name,
      jompas: e.detail.value.password,
      oid: that.data.code
    }
    var that = this;
    var data = {};

    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=user&action=link',
      data: data,
      method: 'POST',
      success: function(res) {
        if (res.data.success) {
          wx.showModal({
            title: 'Copied!',
            content: "You signed in!.",
            confirmText: "Ok",
            showCancel: false,
            success: function() {
              wx.redirectTo({
                url: '../account/account',
              })
            }
          })
        } else {
          wx.showModal({
            title: 'Error',
            content: res.data.message,
            showCancel: false,
            confirmText: 'Ok',
          })
        }
      },
      fail: function(res) {},
      complete: function(res) {},
    })

  },
  createAccount: function() {
    wx.login({
      success: function(resU) {
        var data = {
          code: resU.code
        };
        wx.request({
          url: 'https://www.tianjinexpats.com/api.php?object=user&action=create',
          method: 'POST',
          data: data,
          success: function(res) {
            wx.hideLoading();
            if (res.data.success == true) {
              wx.showToast({
                title: 'Success!',
                icon: 'success',
                duration: 2000,
                success: function() {
                  setTimeout(function() {
                    wx.redirectTo({
                      url: '../index/index',
                      success: function(res) {},
                      fail: function(res) {},
                      complete: function(res) {},
                    })
                  }, 2000)
                }
              });
              var user = that.data.user;
              that.data.user.email = e.detail.value.email;
              that.data.user.username = e.detail.value.name;
              that.data.user.name = e.detail.value.name;
              that.setData({
                action: 'Save',
                user: that.data.user
              });
            } else {
              wx.showModal({
                title: "Error",
                content: res.data.message,
                confirmText: "Ok",
                showCancel: false
              });
            }
          },
          fail: function() {
            wx.hideLoading();
          }
        })
      }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    var that = this;
    wx.showLoading({
      title: 'Loading ....',
    });
    wx.showNavigationBarLoading();
    var code = '';

    wx.login({
      success: function(res) {
        if (res.code) {
          //Initiate network request
          code = res.code;
          wx.getUserInfo({
            success: function(resU) {
              that.setData({
                code: code,
                user: resU.userInfo
              });
              var data = {
                code: code,
                alias: resU.userInfo.nickName
              };
              wx.request({
                url: 'https://www.tianjinexpats.com/api.php?object=user&action=get',
                method: 'POST',
                data: data,
                success: function(res2) {
                  var tmp = [];
                  if (res2.data.success === true) {
                    tmp = Object.assign(res2.data.obj, resU.userInfo);
                    that.setData({
                      action: 'Save'
                    });
                  } else {
                    tmp = resU.userInfo;
                    that.setData({
                      code: res2.data.code,
                      action: 'Create account'
                    });
                  }

                  that.setData({
                    user: tmp
                  });
                  wx.hideLoading();
                  wx.hideNavigationBarLoading();
                },
                fail: function() {
                  wx.hideLoading();
                  wx.hideNavigationBarLoading();
                }
              })
            },
            fail: function() {
              that.openSettings();
              wx.hideLoading();
              wx.hideNavigationBarLoading();
            }
          });
        } else {
          console.log('Failed to obtain user login status!' + res.errMsg)
        }
      }
    });
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function() {}
})