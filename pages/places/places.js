var app = getApp()
Page({
  data: {
    places: [],
    place: '',
    page : 1,
    category: 0,
    //categories: [{id:0,name:'Pick up a category'}],
    categories: [{ id: 95, name: 'All' }],
    district:0,
    lastCategory:100,
    name: '',
    districts: ['districts'],
    gal: {},
    /*
    mainCategories : [
      {
        id: 100,
        name: "Restaurants Dining",
        img: 'restaurant'
      },
      {
        id: 101,
        name: "Nightlife Bar",
        img: 'night'
      },
      {
        id: 121,
        name: "Shopping service",
        img: 'shopping'
      },
      {
        id: 102,
        name: "Residences Hotels",
        img: 'hotel'
      },
      {
        id: 180,
        name: "Recreations Sports",
        img: 'sport'
      },
      {
        id: 200,
        name: "Cultures Arts",
        img: 'arts'
      },
      {
        id: 104,
        name: "Beauty Health",
        img: 'beauty'
      },
      {
        id: 186,
        name: "Tourism Travel",
        img: 'tourism'
      },
      {
        id: 103,
        name: "Education Schools",
        img: 'education'
      },
      {
        id: 188,
        name: "Community Religion",
        img: 'religion'
      },
      {
        id: 105,
        name: "Governement Business",
        img: 'gov'
      },
      {
        id: 133,
        name: "Others",
        img: 'others'
      }
    ]
    */
  },
  goGroup: function () {
    wx.redirectTo({
      url: '../page/artipagecle?id=3156'
    })
  },
  goShares: function () {
    wx.redirectTo({
      url: '../page/page?id=3193'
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
  goTickets: function (event) {
    wx.redirectTo({
      url: '../tickets/tikets'
    })
  },
  goTo: function (event) {
    wx.navigateTo({
      url: '../' + event.currentTarget.dataset.url
    })
  },
  searchName: function (event) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&category=' +
      that.data.categories[that.data.category].id +
      '&dis=' + that.data.districts[that.data.district] +
      '&name=' + event.detail.value,
      success: function (res) {
        that.setData({
          places: res.data.obj,
          place : event.detail.value
        });
        wx.hideLoading();
      }
    });
  },
  selectCategory: function (event) {
    var that = this;
    this.setData({
      category: event.detail.value,
    });
    this.setData({
      lastCategory: that.data.categories[that.data.category].id
    });
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    
    if (that.data.lastCategory == 0) {
      this.setData({
        lastCategory: 95
      });
    }
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&category=' + 
      that.data.lastCategory +
      '&dis=' + that.data.districts[that.data.district],
      success: function (res) {
        var cats = [];
        cats.push({ id: 0, name: 'Select sub-category' });
        cats.push({id:95,name:'All'});
        cats = cats.concat(res.data.options.categories);
        that.setData({
          places: res.data.obj,
          categories:cats,
          category:1,
          name:''
        });
        wx.hideLoading();
      }
    });
  },
  selectCategoryIcone: function (event) {
    var that = this;
    this.setData({
      lastCategory: event.currentTarget.dataset.id
    });
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&category=' +
      event.currentTarget.dataset.id +
      '&dis=' + that.data.districts[that.data.district],
      success: function (res) {
        var cats = [];
        cats.push({ id: 0, name: 'Select sub-category' });
        cats.push({ id: 95, name: 'All' });
        cats = cats.concat(res.data.options.categories);
        that.setData({
          places: res.data.obj,
          categories: cats,
          category: 1,
          name: ''
        });
        wx.hideLoading();
      }
    });
  },
  selectDistrict: function (event) {
    this.setData({ district: event.detail.value });
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&category=' + that.data.categories[that.data.category] + '&dis=' + that.data.districts[that.data.district],
      success: function (res) {
        that.setData({
          places: that.data.places.concat(res.data.obj)
        });
        wx.hideLoading();
      }
    });
  },
  goto: function (event) {
    wx.navigateTo({
      url: '../places/place?id=' + event.currentTarget.dataset.id
    })
  },
  onReachBottom: function (event) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });    
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&page='
       + that.data.page + '&category=95' + /*that.data.lastCategory 
       + */'&dis=' +that.data.districts[that.data.district]
      + '&name=' + that.data.place,
      success: function (res) {
        that.setData({
          page: that.data.page+1,
          places: that.data.places.concat(res.data.obj),
        });
        wx.hideLoading();
      }
    });
  },
  onLoad: function (options) {
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    if (options.id > 0) {
      that.setData({
        lastCategory:options.id
      });
    }
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=places&category=95' /*+ that.data.lastCategory*/,
      success: function (res) {
        that.setData({
          places: res.data.obj,
          categories: that.data.categories.concat(res.data.options.categories)
        });
        wx.hideLoading();
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?action=gallery',
      success: function (res) {
        that.setData({
          gal: res.data.obj
        });
      }
    });
  },
  GotoAddress: function (event) {
    var where = event.currentTarget.dataset.where;
    if (where == 'home') {
      where = 'index';
    }
    wx.navigateTo({
      url: '../' + where + '/' + where
    });
  },
  onShareAppMessage: function () {
    var name = "places";
    var c = this.data.lastCategory;
    if (this.data.lastCategory > 0) {
      this.data.mainCategories.forEach(function (e) {
        if (e.id == c){
          name = e.name;
        }
      });
    }
    return {
      title: 'Tianjin expats - ' + name, path: '/pages/places/places?id=' + this.data.lastCategory,
      success: function (res) { },
      fail: function (res) { }
    }
  }
})