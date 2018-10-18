var app = getApp()
Page({
    data: {
        markers: [],
        places: [],
        place: '',
        page: 0,
        tags: [],
        tag: 0,
        district: 0,
        lastTag: "restaurant",
        name: '',
        districts: ['districts'],
        gal: {},
        latitude: 0,
        longitude: 0,
        scroll: true,
        mainTags: [{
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
    goGroup: function() {
        wx.navigateTo({
            url: '../page/artipagecle?id=3156'
        })
    },
    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    search: function(name) {
        var that = this;
        var url = 'https://tianjin.goexpats.com/api.php?object=place&action=getAll';
        if (name != '') {
            url = url + '&name=' + name;
        } else {
            url = url + '&tag=' + that.data.lastTag + '&page=' + that.data.page;
        }
        wx.request({
            url: url,
            success: function(res) {
                var cats = [];
                var place_img = 0;
                cats = res.data.options.tags;
                that.setData({
                    tags: cats,
                    tag: 0,
                });
                if (that.data.page != 0 && name == '') {
                    that.setData({
                        places: that.data.places.concat(res.data.obj),
                    });
                } else {
                    that.setData({
                        places: res.data.obj,
                    });
                    that.data.places.forEach(function(entry) { // Add marker for each 20 places
                        place_img = place_img + 1;
                        that.setMarker(entry.jr_longitude, entry.jr_latitude, place_img, entry.id, entry.title);
                    });
                }

                //set the scrolling off if result less than 20
                if (res.data.obj.length < 20) {
                    that.setData({
                        scroll: false
                    });
                }

                // Set global Data Markers
                that.setData({
                    markers: that.data.markers,
                });

                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
    },
    searchName: function(event) {
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        wx.showNavigationBarLoading();
        that.setData({
            page: 0,
            markers: [],
            scroll: true
        })
        that.search(event.detail.value);
    },
    selectTag: function(event) {
        var that = this;
        this.setData({
            tag: event.currentTarget.dataset.value,
            lastTag: event.currentTarget.dataset.value.value,
            page: 0,
            markers: [],
            scroll: true
        });
        var that = this;
        wx.showLoading({ title: 'Loading ....', });

        <<
        <<
        << < HEAD
        wx.hideLoading();
        wx.hideNavigationBarLoading();
    }
});
},
nextPage: function() {
        this.setData({
            page: this.data.page + 1
        })
        this.search('');
    },
    previousPage: function() {
        this.setData({
            page: this.data.page - 1
        })
        this.search('');
    },
    searchName: function(event) {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
        });
        wx.showNavigationBarLoading();
        that.setData({
            page: 0,
            markers: [],
            scroll: true
        })
        that.search(event.detail.value);
    },
    selectTag: function(event) {
        var that = this;
        this.setData({
            tag: event.currentTarget.dataset.value,
            lastTag: event.currentTarget.dataset.value.value,
            page: 0,
            markers: [],
            scroll: true
        });
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
        });

        if (that.data.lastTag == 0) {
            this.setData({
                lastTag: 49
            });
        }
        that.search('');
    },
    selectTagIcone: function(event) {
        var that = this;
        this.setData({
            lastTag: event.currentTarget.dataset.id,
            page: 0,
            markers: [],
            scroll: true
        });
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
        });
        that.search('');
    },
    goto: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    onReachBottom: function(event) {
        // var that = this;
        // if (that.data.scroll) {
        //   wx.showLoading({ title: 'Loading ....', });
        //   that.setData({
        //     page: that.data.page + 1,
        //   });
        //   that.search('');
        // }
    },
    onLoad: function(options) {
        var that = this;
        that.getCenterLocation(); // Good position of map view
        wx.showLoading({
            title: 'Loading ....',
        });
        if (typeof options.tag != 'undefined' && options.tag != '') {
            that.setData({
                lastTag: options.tag
            });
        }
        that.search('');
        wx.request({
            url: 'https://www.tianjinexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        });
    },
    onShareAppMessage: function() {
        var name = "places";
        var c = this.data.lastTag;
        if (this.data.lastTag > 0) {
            this.data.mainTags.forEach(function(e) {
                if (e.id == c) {
                    name = e.name;
                }
            });
        }
        return {
            title: 'Places (' + this.data.lastTag + ')',
            path: '/pages/places/places?tag=' + this.data.lastTag,
            success: function(res) {},
            fail: function(res) {}
        }
    },

    getCenterLocation: function() {
        var that = this;
        wx.getLocation({
            type: 'wgs84',
            success: function(res) {
                that.setData({
                    latitude: res.latitude,
                    longitude: res.longitude
                });
            },
            fail: function() {
                that.setData({
                    latitude: 39.13181514,
                    longitude: 117.21137531,
                })
            },
        });
    },
    setMarker: function(longitude, latitude, img, id, title) {
        var that = this;
        that.data.markers.push({
            id: id,
            title: title,
            iconPath: "../../pictures/places/" + img + ".png",
            latitude: latitude,
            longitude: longitude,
            width: 25,
            height: 25
        })
    },
    markertap(e) {
        wx.navigateTo({
            url: '../places/place?id=' + e.markerId,
        })
    }, ===
    ===
    =
    if (that.data.lastTag == 0) {
        this.setData({
            lastTag: 49
        });
    }
that.search('');
},
selectTagIcone: function(event) {
        var that = this;
        this.setData({
            lastTag: event.currentTarget.dataset.id,
            page: 0,
            markers: [],
            scroll: true
        });
        var that = this;
        wx.showLoading({ title: 'Loading ....', });
        that.search('');
    },
    goto: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    onReachBottom: function(event) {
        var that = this;
        if (that.data.scroll) {
            wx.showLoading({ title: 'Loading ....', });
            that.setData({
                page: that.data.page + 1,
            });
            that.search('');
        }
    },
    onLoad: function(options) {
        var that = this;
        that.getCenterLocation(); // Good position of map view
        wx.showLoading({ title: 'Loading ....', });
        if (typeof options.tag != 'undefined' && options.tag != '') {
            that.setData({
                lastTag: options.tag
            });
        }
        that.search('');
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        });
    },
    onShareAppMessage: function() {
        var name = "places";
        var c = this.data.lastTag;
        if (this.data.lastTag > 0) {
            this.data.mainTags.forEach(function(e) {
                if (e.id == c) {
                    name = e.name;
                }
            });
        }
        return {
            title: 'Places (' + this.data.lastTag + ')',
            path: '/pages/places/places?tag=' + this.data.lastTag,
            success: function(res) {},
            fail: function(res) {}
        }
    },

    getCenterLocation: function() {
        var that = this;
        wx.getLocation({
            type: 'wgs84',
            success: function(res) {
                that.setData({
                    latitude: res.latitude,
                    longitude: res.longitude
                });
            },
            fail: function() {
                that.setData({
                    latitude: 39.13181514,
                    longitude: 117.21137531,
                })
            },
        });
    },
    setMarker: function(longitude, latitude, img, id, title) {
        var that = this;
        that.data.markers.push({
            id: id,
            title: title,
            iconPath: "../../pictures/places/" + img + ".png",
            latitude: latitude,
            longitude: longitude,
            width: 25,
            height: 25
        })
    },
    markertap(e) {
        wx.navigateTo({
            url: '../places/place?id=' + e.markerId,
        })
    }, >>>
    >>>
    > master
})