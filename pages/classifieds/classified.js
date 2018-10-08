// pages/classifieds/classified.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    classified: {}
  },
  postReview: function() {
    wx.navigateTo({
      url: '../places/review_post?id=' + this.data.classified.id
    });
  },
  copyMail: function() {
    wx.setClipboardData({
      data: this.data.classified.email,
    });
    wx.showToast({
      title: 'Copy email into clipboard.',
      icon: 'success',
      duration: 2000
    })
  },
  copyWechat: function() {
    wx.setClipboardData({
      data: this.data.classified.wechat,
    });
    wx.showToast({
      title: 'Copy wechat into clipboard.',
      icon: 'success',
      duration: 2000
    })
  },
  openUrl: function() {
    wx.setClipboardData({
      data: this.data.classified.web,
    });
    wx.showToast({
      title: 'Copy URL into clipboard.',
      icon: 'success',
      duration: 2000
    })
  },
  makecall: function() {
    wx.makePhoneCall({
      phoneNumber: this.data.classified.tel
    });
  },
  edit: function() {
    wx.navigateTo({
      url: '../page/iframe?url=XXXX',
      success: function(res) {},
      fail: function(res) {},
      complete: function(res) {},
    })
  },
  getClassified: function(id, code) {
    var that = this;
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=classified&action=get&id=' + id,
      success: function(res) {
        res.data.obj.id = id;
        that.setData({
          classified: res.data.obj,
        });
      },
      complete: function() {
        wx.hideLoading();
        wx.hideNavigationBarLoading();
      }
    });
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

    wx.login({
      success: function(resL) {
        wx.getUserInfo({
          success: function(usr) {
            that.getClassified(options.id, resL.code);
            that.setData({
              user: usr.userInfo.nickName
            })
          },
          fail: function() {
            that.getClassified(options.id, "anonymous");
            that.setData({
              user: "anonymous"
            })
          }
        });
      },
      fail: function() {
        that.getClassified(options.id, "anonymous");
        that.setData({
          user: "anonymous"
        })
      }
    })

    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=gallery&action=get',
      success: function(res) {
        that.setData({
          gal: res.data.obj
        });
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
  onShareAppMessage: function() {
    return {
      title: this.data.classified.title,
      success: function(res) {},
      fail: function(res) {}
    }
  }
})