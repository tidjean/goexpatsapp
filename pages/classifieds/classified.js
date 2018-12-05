// pages/classifieds/classified.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    classified: {},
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
    var that = this;
    wx.navigateTo({
      url: '../page/edit?id=' + that.data.classified.id
    })
  },
  getClassified: function(id, code) {
    var that = this;
    wx.request({
      url: 'https://tianjin.goexpats.com/api.php?object=classified&action=get&id=' + id + '&code=' + code,
      success: function(res) {
        res.data.obj.id = id;
        that.setData({
          classified: res.data.obj,
        });
        wx.hideLoading();
      }
    });
  },
  showPicture: function() {
    var urls = [];
    this.data.classified.pictures.forEach(function(e, i) {
      // http simple, not https
      urls.push("https://tianjin.goexpats.com/media/reviews/photos/" + e);
    });
    wx.previewImage({
      current: '', // 当前显示图片的http链接
      urls: urls // 需要预览的图片http链接列表 
    })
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
    console.log('id:::', options.id);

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
        that.getEvent(options.id, "anonymous");
        that.setData({
          user: "anonymous"
        })
      }
    })

    wx.request({
      url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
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
      imageUrl: 'https://tianjin.goexpats.com/media/reviews/photos/' + this.data.classified.pictures[0],
      success: function(res) {},
      fail: function(res) {}
    }
  }
})