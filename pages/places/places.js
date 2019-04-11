var user = require('../../services/user.js');
var app = getApp();

Page({
    data: {
        markers: [],
        points: [],
        placesFirst: [],
        placesSecond: [],
        place: '',
        page: 0,
        tags: [],
        tag: 0,
        vote: {},
        district: 0,
        lastTag: "restaurant",
        name: '',
        districts: ['districts'],
        gal: {},
        latitude: 0,
        longitude: 0,
        next: true,
        user: {},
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
    setPlaces: function(places) {
        var first = [];
        var second = [];
        var end = 3;
        if (places.length < 3) {
            end = places.length;
        }
        for (var i = 0; i < end; i++) {
            first.push(places[i]);
        }
        places = places.slice(0, 10);
        for (var j = 3; j < places.length; j++) {
            second.push(places[j]);
        }
        this.setData({
            placesFirst: first,
            placesSecond: second
        });
    },
    search: function(name) {
        var that = this;
        var url = app.globalData.urlApi + 'api.php?object=place&action=getAll';

        if (name != '' && name != undefined) {
            url = url + '&name=' + name;
        } else {
            url = url + '&tag=' + that.data.lastTag + '&page=' + that.data.page;
        }
        if (that.data.user.account == 'registered') {
            url = url + '&code=' + that.data.user.wechatId;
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
                    vote: res.data.options.votes
                });
                that.setPlaces(res.data.obj);
                that.setData({
                    markers: [],
                    points: []
                })
                res.data.obj.forEach(function(entry) { // Add marker for each 20 places
                    place_img = place_img + 1;
                    that.setMarker(entry.jr_longitude, entry.jr_latitude, place_img, entry.id, entry.title);
                });

                //set the scrolling off if result less than 20
                if (res.data.obj.length < 10) {
                    that.setData({
                        next: false
                    });
                } else if (res.data.obj.length == 0 && name != '') {
                    that.setData({
                        page
                    })
                }

                // Set global Data Markers
                that.setData({
                    markers: that.data.markers,
                    points: that.data.points,
                });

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
            mask: true
        });
        wx.showNavigationBarLoading();
        that.setData({
            page: 0,
            next: true,
            markers: [],
            points: []
        })
        that.search(event.detail.value);
    },
    selectTag: function(event) {
        var that = this;
        this.setData({
            tag: event.currentTarget.dataset.value,
            lastTag: event.currentTarget.dataset.value.value,
            page: 0,
            next: true,
            markers: [],
            points: []
        });
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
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
            next: true,
            markers: [],
            points: []
        });
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        that.search('');
    },
    addPlace: function() {
        wx.navigateTo({
            url: '../page/post_listing?openid=' + this.data.user.wechatId + '&dest=add-place&uid=' + this.data.user.uid
        })
    },
    onReachBottom: function(event) {},
    onLoad: function(options) {

        var that = this;
        that.getCenterLocation(); // Good position of map view
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        if (typeof options.tag != 'undefined' && options.tag != '') {
            that.setData({
                lastTag: options.tag
            });
            var userData = user.getUser('/pages/places/places?tag=' + options.tag);
            this.setData({
                user: userData
            });
        } else {
            var userData = user.getUser('/pages/places/places');
            this.setData({
                user: userData
            });
        }
        if (options.search != '') {
            that.search(options.search);
        } else {
            that.search('');
        }
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=gallery&action=get',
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
                that.setData({
                    latitude: 39.13181514,
                    longitude: 117.21137531,
                })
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
        console.log(latitude, longitude);
        if (latitude != 0 && longitude != 0) {
            that.data.markers.push({
                id: id,
                title: title,
                iconPath: "../../pictures/places/" + img + ".png",
                // iconPath: "../../pictures/infos_icons/here.png",
                latitude: latitude,
                longitude: longitude,
                width: 25,
                height: 25
            })
            that.data.points.push({
                latitude: latitude,
                longitude: longitude
            });
        }
    },
    markertap(e) {
        wx.navigateTo({
            url: '../places/place?id=' + e.markerId,
        })
    },
})