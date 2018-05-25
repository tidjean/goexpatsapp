var app = getApp()
Page({
  data: {
    markers: [],
    places: [],
    place: '',
    page: 1,
    tags: [{ id: 49, text: 'All' }],
    tag: 0,
    district: 0,
    lastTag: "restaurant",
    name: '',
    districts: ['districts'],
    gal: {},
    latitude: 0,
    longitude: 0,

    mainTags: [
      {
        id: "restaurant",
        name: "Restaurants Dining",
        img: 'restaurant'
      },
      {
        id: "nightlife",
        name: "Nightlife Bar",
        img: 'night'
      },
      {
        id: "shopping-services",
        name: "Shopping service",
        img: 'shopping'
      },
      {
        id: "residences-hotels",
        name: "Residences Hotels",
        img: 'hotel'
      },
      {
        id: "recreations-sports",
        name: "Recreations Sports",
        img: 'sport'
      },
      {
        id: "culture-art",
        name: "Cultures Arts",
        img: 'arts'
      },
      {
        id: "beauty-health",
        name: "Beauty Health",
        img: 'beauty'
      },
      {
        id: "tourism-travel",
        name: "Tourism Travel",
        img: 'tourism'
      },
      {
        id: "education-schools",
        name: "Education Schools",
        img: 'education'
      },
      {
        id: "community-religion",
        name: "Community Religion",
        img: 'religion'
      },
      {
        id: "governement-business",
        name: "Governement Business",
        img: 'gov'
      },
      {
        id: "districts-areas",
        name: "Districts Areas",
        img: 'others'
      }
    ]
  },
  goGroup: function () {
    wx.redirectTo({
      url: '../page/artipagecle?id=3156'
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
      url: 'https://www.tianjinexpats.com/api2.php?object=place&action=getAll&name=' + event.detail.value,
      success: function (res) {
        that.setData({
          places: res.data.obj,
          place: event.detail.value,
        });
        wx.hideLoading();
      }
    });
  },
  selectTag: function (event) {
    var that = this;
    this.setData({
      tag: event.detail.value,
    });
    this.setData({
      lastTag: that.data.tags[that.data.tag].value
    });
    var that = this;
    wx.showLoading({ title: 'Loading ....', });

    if (that.data.lastTag == 0) {
      this.setData({
        lastTag: 49
      });
    }
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=place&action=getAll&tag=' + that.data.lastTag,
      success: function (res) {
        var cats = [];
        if (that.data.lastTag == 49) {
          cats.push({ value: 49, text: 'Select tag' });
        }
        else {
          cats.push({ value: 0, text: 'Select sub-tag' });
          cats.push({ value: 49, text: 'All' });
        }

        cats = cats.concat(res.data.options.tags);
        that.setData({
          places: res.data.obj,
          tags: cats,
          tag: 0,
          name: ''
        });
        wx.hideLoading();
      }
    });
  },
  selectTagIcone: function (event) {
    var that = this;
    this.setData({
      lastTag: event.currentTarget.dataset.id
    });
    var that = this;
    wx.showLoading({ title: 'Loading ....', });
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=place&action=getAll&tag=' + event.currentTarget.dataset.id,
      success: function (res) {
        var cats = [];
        cats.push({ value: 0, text: 'Select sub-tag' });
        cats.push({ value: 49, text: 'All' });
        cats = cats.concat(res.data.options.tags);
        that.setData({
          places: res.data.obj,
          tags: cats,
          tag: 0,
          name: ''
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
      url: 'https://www.tianjinexpats.com/api2.php?object=place&action=getAll&page=' +
      that.data.page +
      '&tag=' + that.data.lastTag +
      '&page=' + that.data.page +
      '&name=' + that.data.place,
      success: function (res) {
        that.setData({
          page: that.data.page + 1,
        });
        if (typeof res.data.obj != null && res.data.obj != null) {
          that.setData({
            places: that.data.places.concat(res.data.obj),
          });
        }
        wx.hideLoading();
      }
    });
  },
  onLoad: function (options) {
    var that = this;
    that.getCenterLocation(); // Good position of map view
    wx.showLoading({ title: 'Loading ....', });
    if (typeof options.tag != 'undefined' && options.tag != '') {
      that.setData({
        lastTag: options.tag
      });
    }
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=place&action=getAll&tag=' + that.data.lastTag,
      success: function (res) {
        var cats = [];
        var place_img = 0;
        cats.push({ value: 0, text: 'Select sub-tag' });
        cats.push({ value: 49, text: 'All' });
        cats = cats.concat(res.data.options.tags);
        that.setData({
          places: res.data.obj,
          tags: cats,
          tag: 0,
        });
        that.data.places.forEach(function (entry) { // Add marker for each 20 places
          place_img = place_img + 1
          that.setMarker(entry.jr_longitude, entry.jr_latitude, place_img, entry.id, entry.title)
        });
        that.setData({ // Set global Data Markers
          markers: that.data.markers,
        });

        wx.hideLoading();
      }
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api2.php?object=gallery&action=get',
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
    var c = this.data.lastTag;
    if (this.data.lastTag > 0) {
      this.data.mainTags.forEach(function (e) {
        if (e.id == c) {
          name = e.name;
        }
      });
    }
    return {
      title: 'Places (' + this.data.lastTag + ')', path: '/pages/places/places?tag=' + this.data.lastTag,
      success: function (res) { },
      fail: function (res) { }
    }
  },

  getCenterLocation: function () {
    var that = this;
    console.log(that.longitude);
    wx.getLocation({
      type: 'wgs84',
      success: function (res) {
        that.setData({
          latitude: res.latitude,
          longitude: res.longitude
        });
      }
    })
  },

  setMarker: function (longitude, latitude, img, id, title) {
    var that = this;
    that.data.markers.push({
      id: id,
      title: title,
      iconPath: "../../pictures/places/" + img + ".png" ,
      latitude: latitude,
      longitude: longitude,
      width: 25,
      height: 25
    })
  },
  markertap(e) {
    console.log(e.markerId)
    wx.navigateTo({
      url: '../places/place?id=' + e.markerId
    })
  },

})