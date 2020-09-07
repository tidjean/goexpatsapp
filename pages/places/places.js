var user = require('../../services/user.js');
var placeService = require('../../services/placeService.js');
var app = getApp();

Page({
        data: {
                CustomBar: app.globalData.CustomBar,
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
                lastTagText: "",
                name: '',
                districts: ['districts'],
                gal: {},
                latitude: 0,
                longitude: 0,
                next: true,
                user: {},
        },
        goGroup: function () {
                wx.navigateTo({
                        url: '../page/artipagecle?id=3156'
                })
        },
        setPlaces: function (places) {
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
        clear() {
                var that = this;
                that.setData({
                        query: ''
                })
        },
        searchE(e) {
                var that = this
                that.setData({
                        name: e.detail.value
                })
                that.search(e.detail.value)
        },
        search: function (name) {
                var that = this;
                var url = 'object=place&action=getAll';

                if (name != '' && name != undefined) {
                        url = url + '&name=' + name;
                } else {
                        url = url + '&tag=' + that.data.lastTag + '&page=' + that.data.page;
                }

                app.loading()
                app.callApi({
                        url: url,
                        success: function (res) {
                                var cats = [];
                                var place_img = 0
                                that.setData({
                                        vote: res.data.options.votes
                                });
                                that.setPlaces(res.data.obj);
                                that.setData({
                                        markers: [],
                                        points: []
                                })
                                res.data.obj.forEach(function (entry) { // Add marker for each 20 places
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
                                })
                                wx.pageScrollTo({
                                        scrollTop: 0,
                                        duration: 500,
                                })
                                app.loading(false)
                        }
                });
        },
        nextPage: function () {
                this.setData({
                        page: this.data.page + 1
                })
                this.search('');
        },
        previousPage: function () {
                this.setData({
                        page: this.data.page - 1
                })
                this.search('');
        },
        searchName: function (event) {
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
        selectTag: function (event) {
                var that = this;
                this.setData({
                        DrawerModalL: false,
                        tag: event.currentTarget.dataset.value,
                        lastTag: event.currentTarget.dataset.value.value,
                        lastTagText: event.currentTarget.dataset.value.text,
                        page: 0,
                        next: true,
                        markers: [],
                        points: []
                });
                var that = this

                if (that.data.lastTag == 0) {
                        this.setData({
                                lastTag: 49,
                                lastTagText: that.data.tags[that.data.indexTag].text,
                        });
                }
                that.search('');
        },
        selectTagIcone: function (event) {
                var that = this;
                this.setData({
                        DrawerModalL: false,
                        lastTag: event.currentTarget.dataset.id,
                        lastTagText: event.currentTarget.dataset.text,

                        page: 0,
                        next: true,
                        markers: [],
                        points: []
                });
                var that = this;
                that.search('');
        },
        selectMainTag(e) {
                this.setData({
                        tagIndex: e.currentTarget.dataset.index
                })
        },
        onReachBottom: function (event) {},
        showCatory() {
                this.setData({
                        DrawerModalL: true
                })
        },
        hideModal() {
                this.setData({
                        DrawerModalL: false
                })
        },
        onLoad: function (options) {

                var that = this;
                that.getCenterLocation() // Good position of map view
                app.loading()

                user.getUser(function (userData) {
                        that.setData({
                                user: userData
                        });
                });

                //get tags
                placeService.getTags(tags => {
                        that.setData({
                                tags,
                                tagIndex: 0
                        })
                        if (typeof options.tag != 'undefined' && options.tag != '') {
                                that.setData({
                                        lastTag: options.tag,
                                        lastTagText: options.tag,

                                })
                        } else {
                                that.setData({
                                        lastTagText: tags[0].text,
                                })
                        }
                        if (options.search != '') {
                                that.search(options.search);
                        } else {
                                that.search('');
                        }
                })

        },
        getCenterLocation: function () {
                var that = this;
                wx.getLocation({
                        type: 'wgs84',
                        success: function (res) {
                                that.setData({
                                        latitude: res.latitude,
                                        longitude: res.longitude

                                });
                                that.setData({
                                        latitude: 39.13181514,
                                        longitude: 117.21137531,
                                })
                        },
                        fail: function () {
                                that.setData({
                                        latitude: 39.13181514,
                                        longitude: 117.21137531,
                                })
                        },

                });
        },
        setMarker: function (longitude, latitude, img, id, title) {
                var that = this;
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
                if (!this.data.DrawerModalL) {
                        wx.navigateTo({
                                url: '../places/place?id=' + e.markerId,
                        })
                }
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
                        title: 'Places (' + this.data.lastTagText + ')',
                        path: '/pages/places/places?tag=' + this.data.lastTag,
                        success: function (res) {},
                        fail: function (res) {}
                }
        },
        onShareTimeline() {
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
                        title: 'Places (' + this.data.lastTagText + ')',
                        path: '/pages/places/places?tag=' + this.data.lastTag,
                        success: function (res) {},
                        fail: function (res) {}
                }
        }
})