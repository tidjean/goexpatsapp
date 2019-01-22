// componants/menu.js
Component({
  /**
   * 组件的属性列表
   */
  properties: {
    display: Boolean
  },

  /**
   * 组件的初始数据
   */
  data: {
    display: 0
  },

  /**
   * 组件的方法列表
   */
  methods: { // Inside All the methods

    goIndex: function(event) {
      wx.reLaunch({
        url: '../index/index',
      })
    },
    goPlaces: function(event) {
      wx.navigateTo({
        url: '../places/places'
      })
    },
    goEvents: function(event) {
      wx.navigateTo({
        url: '../events/events'
      })
    },
    goReviews: function(event) {
      wx.navigateTo({
        url: '../reviews/reviews'
      })
    },
    goAddListing: function() {
      wx.navigateTo({
        url: '../addListing/addListing'
      })
    },
    goConnects: function() {
      wx.navigateTo({
        url: '../page/page?id=3193'
      })
    },
    goTickets: function(event) {
      wx.reLaunch({
        url: '../tickets/tikets'
      })
    },
    goJobs: function(event) {
      wx.navigateTo({
        url: '../classifieds/classifieds?type=job-offer'
      })
    },
    goPersonales: function(event) {
      wx.navigateTo({
        url: '../classifieds/classifieds?type=friendship-language-sports-partner'
      })
    },
    goEbay: function(event) {
      wx.navigateTo({
        url: '../classifieds/classifieds?type=second-hand-sales'
      })
    },
    goRoomate: function(event) {
      wx.navigateTo({
        url: '../classifieds/classifieds?type=roomate'
      })
    },
    goTickets: function(event) {
      wx.navigateTo({
        url: '../tickets/tikets'
      })
    },
    goTo: function(event) {
      wx.navigateTo({
        url: '../' + event.currentTarget.dataset.url
      })
    },
    goBusiness: function(event) {
      wx.navigateTo({
        url: '../arts/arts?type=0'
      });
    },
    goCommunity: function(event) {
      wx.navigateTo({
        url: '../arts/arts?type=2'
      });
    },
    goHowto: function(event) {
      wx.navigateTo({
        url: '../arts/arts?type=1'
      });
    },
    goInquiries: function(event) {
      wx.navigateTo({
        url: '../inquiries/inquiries'
      });
    },
    goLifestyles: function(event) {
      wx.navigateTo({
        url: '../arts/arts?type=3'
      });
    },
    goPostclassified: function() {
      wx.navigateTo({
        url: '../classifieds/post'
      })
    },
    tap: function() {
      this.setData({
        display: !this.data.display,
      });
    },
    goMyaccount: function() {
      wx.reLaunch({
        url: '../account/account'
      });
    },
    report: function () {
      // wx.openSetting({
      //   success(res) {
      //   }
      // })
      wx.navigateTo({
        url: '/pages/report/report',
      })
    }, 
  }
})