// pages/account/account.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    user: {},
    action: 'loading',
    id: '',
    edit: true,
    alias: ''
  },

  formSubmit: function(e) {
    var that = this;
    wx.showLoading({
      title: 'Loading ....',
      mask: true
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
          username: e.detail.value.username,
          code: resU.code,
          img: that.data.img
        };

        wx.request({
          url: 'https://tianjin.goexpats.com/api.php?object=user&action=save',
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
  showEditName: function() {
    if (this.data.edit) {
      wx.showModal({
        title: 'Change name',
        content: 'Choose your login wisely, it can’t be changed.',
        confirmText: 'Ok',
        showCancel: false
      })
      this.setData({
        edit: false
      })
    }
  },
  editName: function() {
    wx.showModal({
      title: "Sorry",
      content: "You cannot change login from the app, please contact the support if needed.",
      confirmText: "Ok",
      showCancel: false
    });
  },
  editLogin: function() {
    wx.showModal({
      title: "Sorry",
      content: "This is your unique and permanent ID, you can use this ID and password to login to tianjin.goexpats.com",
      confirmText: "Ok",
      showCancel: false
    });
  },
  linkAccount: function(e) {
    var that = this;

    wx.showLoading({
      title: 'Loading',
      mask:true
    });
    wx.showNavigationBarLoading();

    var data = {
      name: e.detail.value.name,
      jompas: e.detail.value.password,
      oid: that.data.code,
      img: that.data.img
    }

    wx.request({
      url: 'https://tianjin.goexpats.com/api.php?object=user&action=link',
      data: data,
      method: 'POST',
      success: function(res) {
        if (res.data.success) {
          wx.showModal({
            title: 'Success!',
            content: "You signed in!.",
            confirmText: "Ok",
            showCancel: false,
            success: function() {
              wx.navigateTo({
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
      complete: function(res) {
        wx.hideLoading();
        wx.hideNavigationBarLoading();
      },
    })

  },
  createAccount: function() {
    var that = this;
    wx.login({
      success: function(resU) {
        var data = {
          code: resU.code,
          alias: that.data.alias,
          img: that.data.img
        };
        wx.showLoading({
          title: 'Loading...',
          mask: true,
        });
        wx.showNavigationBarLoading();
        wx.request({
          url: 'https://tianjin.goexpats.com/api.php?object=user&action=create',
          method: 'POST',
          data: data,
          success: function(res) {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            if (res.data.success == true) {
              wx.showToast({
                title: 'Success!',
                icon: 'success',
                duration: 2000,
                success: function() {
                  wx.redirectTo({
                    url: '../account/account'
                  })
                }
              });
              var user = that.data.user;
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
            wx.hideNavigationBarLoading();
          }
        })
      }
    })
  },
  bindGetUserInfo: function(e) {
     if (e.detail.userInfo) {
      //用户按了允许授权按钮 
      wx.redirectTo({
        url: 'account'
      })
    } else {
      //用户按了拒绝按钮
    }
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    var that = this;
    wx.showLoading({
      title: 'Loading ....',
      mask: true
    });
    wx.showNavigationBarLoading();
    var code = '';

    wx.login({
      success: function(res) {
        if (res.code) {
          //Initiate network request
          code = res.code;
          wx.getUserInfo({
            success: function (resU) {
              that.setData({
                code: code,
                img: resU.userInfo.avatarUrl,
                user: resU.userInfo,
                alias: resU.userInfo.nickName
              });
              var data = {
                code: code,
                alias: resU.userInfo.nickName,
                img: resU.userInfo.avatarUrl
              };
              wx.request({
                url: 'https://tianjin.goexpats.com/api.php?object=user&action=get',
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
              that.setData({
                action: 'askPermission'
              });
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