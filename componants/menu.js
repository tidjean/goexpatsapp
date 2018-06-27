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

    goIndex: function (event) {
      wx.reLaunch({
        url: '../index/index'
      })
    },
    goPlaces: function (event) {
      wx.redirectTo({
        url: '../places/places'
      })
    },
    goEvents: function (event) {
      wx.redirectTo({
        url: '../events/events'
      })
    },
    goReviews: function (event) {
      wx.redirectTo({
        url: '../reviews/reviews'
      })
    },
    goAddListing: function () {
      wx.navigateTo({
        url: '../addListing/addListing'
      })
    },
    goConnects: function () {
      wx.redirectTo({
        url: '../page/page?id=3193'
      })
    },
    goTickets: function (event) {
      wx.redirectTo({
        url: '../tickets/tikets'
      })
    },
    goJobs: function (event) {
      wx.redirectTo({
        url: '../classifieds/classifieds?type=job-offer'
      })
    },
    goPersonales: function (event) {
      wx.redirectTo({
        url: '../classifieds/classifieds?type=friendship-language-sports-partner'
      })
    },
    goEbay: function (event) {
      wx.redirectTo({
        url: '../classifieds/classifieds?type=second-hand-sales'
      })
    },
    goRoomate: function (event) {
      wx.redirectTo({
        url: '../classifieds/classifieds?type=roomate'
      })
    },
    goTickets: function (event) {
      wx.redirectTo({
        url: '../tickets/tikets'
      })
    },
    goTo: function (event) {
      wx.redirectTo({
        url: '../' + event.currentTarget.dataset.url
      })
    },
    goBusiness: function (event) {
      wx.redirectTo({
        url: '../business/business'
      });
    },
    goCommunity: function (event) {
      wx.redirectTo({
        url: '../community/community'
      });
    },
    goHowto: function (event) {
      wx.redirectTo({
        url: '../howto/howto'
      });
    },
    goInquiries: function (event) {
      wx.redirectTo({
        url: '../inquiries/inquiries'
      });
    },
    goLifestyles: function (event) {
      wx.redirectTo({
        url: '../lifestyles/lifestyles'
      });
    },
    goPostclassified: function () {
      wx.navigateTo({
        url: '../classifieds/post'
      })
    },
    tap: function () {
      this.setData({
        display: !this.data.display,
      });
    },
    goMyaccount: function () {
      wx.redirectTo({
        url: '../account/account'
      });
    }
  }
})
