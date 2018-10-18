// events.js
Page({
<<<<<<< HEAD
  data: {
    eventsFirst: [],
    eventsSecond: [],
    gal: {}
  },
  goTo: function(event) {
    wx.navigateTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  goto: function(event) {
    wx.navigateTo({
      url: '../events/event?id=' + event.currentTarget.dataset.id
    })
  },
  setEvents: function(events) {
    var first = [];
    var second = [];
    var end = 3;
    if (events.length < 3) {
      end = events.length;
    }
    for (var i = 0; i < end; i++) {
      first.push(events[i]);
    }
    for (var j = 3; j < events.length; j++) {
      second.push(events[j]);
    }
    this.setData({
      eventsFirst: first,
      eventsSecond: second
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
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=event&action=getAll',
      success: function(res) {
        that.setEvents(res.data.obj);
        wx.hideLoading();
        wx.hideNavigationBarLoading();
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=gallery&action=get',
      success: function(res) {
        that.setData({
          gal: res.data.obj
        });
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function() {
=======
    data: {
        events: [],
        gal: {}
    },
    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    goto: function(event) {
        wx.navigateTo({
            url: '../events/event?id=' + event.currentTarget.dataset.id
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.showNavigationBarLoading();
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=event&action=getAll',
            success: function(res) {
                that.setData({
                    events: res.data.obj,
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function() {
=======
    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function() {
=======
    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function() {
=======
    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function() {
=======
    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function() {
=======
    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function() {
>>>>>>> master

    },

<<<<<<< HEAD
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function() {
    return {
      title: 'Events',
      path: '/pages/events/events',
      success: function(res) {},
      fail: function(res) {}
=======
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {
        return {
            title: 'Events',
            path: '/pages/events/events',
            success: function(res) {},
            fail: function(res) {}
        }
>>>>>>> master
    }
})