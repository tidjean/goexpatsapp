// Converted from JS to TS
// TODO: Add proper TypeScript types
var user = require('../../services/userService');
var placeService = require('../../services/placeService.js');
Page({
    data: {
        CustomBar: getApp().globalData.CustomBar,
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
        api: ''
    },
    setPlaces(places) {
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
        });
    },
    searchE(e) {
        var that = this;
        that.setData({
            name: e.detail.value
        });
        that.search(e.detail.value);
    },
    search(name) {
        var that = this;
        var url = 'place/getAll/';
        var listing_ids = []; //list of the ids to not double the markers
        if (name != '' && name != undefined) {
            url = url + '?name=' + name;
        }
        else {
            url = url + '?tag=' + that.data.lastTag + '&page=' + that.data.page;
        }
        getApp().loading();
        getApp().callApi({
            url: url,
            success(res) {
                that.setData({
                    vote: res.data.options.votes
                });
                that.setPlaces(res.data.obj);
                that.setData({
                    markers: [],
                    points: []
                });
                res.data.obj.forEach(function (entry) {
                    if (typeof entry.jr_longitude != 'undefined' && typeof entry.jr_latitude != 'undefined') {
                        var src = null;
                        entry.medias.forEach(element => {
                            if (element.type == 'photo') {
                                src = element.src;
                            }
                        });
                        if (src !== null) {
                            that.setMarker(entry.jr_longitude, entry.jr_latitude, src, entry.id, entry.title);
                            listing_ids.push(entry.id);
                        }
                    }
                });
                //set the scrolling off if result less than 20
                if (res.data.obj.length < 10) {
                    that.setData({
                        next: false
                    });
                }
                else if (res.data.obj.length == 0 && name != '') {
                    that.setData({
                        page: that.data.page
                    });
                }
                // Set global Data Markers
                that.setData({
                    markers: that.data.markers,
                    points: that.data.points,
                });
                wx.pageScrollTo({
                    scrollTop: 0,
                    duration: 500,
                });
                getApp().loading(false);
                //get all others markers
                var dataMarker = {};
                if (name != '' && name != undefined) {
                    dataMarker.name = name;
                }
                else {
                    dataMarker.tag = that.data.lastTag;
                }
                placeService.getMarkers(dataMarker, res => {
                    res.forEach(function (entry) {
                        if (typeof entry.jr_longitude != 'undefined' && typeof entry.jr_latitude != 'undefined' && !listing_ids.includes(entry.content_id_use)) {
                            that.setMarker(entry.jr_longitude, entry.jr_latitude, '', entry.content_id_use, '');
                        }
                    });
                    that.setData({
                        markers: that.data.markers,
                        points: that.data.points,
                    });
                });
            }
        });
    },
    nextPage() {
        this.setData({
            page: this.data.page + 1
        });
        this.search('');
    },
    previousPage() {
        this.setData({
            page: this.data.page - 1
        });
        this.search('');
    },
    searchName(event) {
        var that = this;
        getApp().loading();
        that.setData({
            page: 0,
            next: true,
            markers: [],
            points: []
        });
        that.search(event.detail.value);
    },
    selectTag(event) {
        wx.redirectTo({
            url: '/pages/places/places?tag=' + event.currentTarget.dataset.value.value
        });
    },
    selectTagIcone(event) {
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
        });
    },
    onReachBottom() { },
    showCatory() {
        this.setData({
            DrawerModalL: true
        });
    },
    hideModal() {
        this.setData({
            DrawerModalL: false
        });
    },
    onLoad(options) {
        getApp().onLoad();
        var that = this;
        var api = wx.getStorageSync('api');
        that.getCenterLocation(); // Good position of map view
        getApp().loading();
        user.getUser(function (userData) {
            that.setData({
                user: userData,
                api: api.name
            });
        });
        //get tags
        placeService.getTags(tags => {
            that.setData({
                tags,
                tagIndex: 0
            });
            if (typeof options.tag != 'undefined' && options.tag != '') {
                that.setData({
                    lastTag: options.tag,
                });
                tags.forEach(t => {
                    if (t.subTags.length > 0) {
                        t.subTags.forEach(t2 => {
                            if (t2.value == options.tag) {
                                that.setData({
                                    lastTagText: t2.text,
                                });
                            }
                        });
                    }
                });
            }
            else {
                that.setData({
                    lastTagText: tags[0].text,
                });
            }
            if (options.search != '') {
                that.search(options.search);
            }
            else {
                that.search('');
            }
        });
    },
    getCenterLocation() {
        var that = this;
        wx.getLocation({
            type: 'wgs84',
            success(res) {
                that.setData({
                    latitude: res.latitude,
                    longitude: res.longitude
                });
                that.setData({
                    latitude: 39.13181514,
                    longitude: 117.21137531,
                });
            },
            fail() {
                that.setData({
                    latitude: 39.13181514,
                    longitude: 117.21137531,
                });
            },
        });
    },
    setMarker(longitude, latitude, img, id, title) {
        var that = this;
        function isFloat(n) {
            return n.indexOf('.') != -1;
        }
        if (latitude != 0 && longitude != 0 && isFloat(latitude) && isFloat(longitude)) {
            var tmp = {
                id: id,
                title: title,
                iconPath: img,
                latitude: latitude,
                longitude: longitude,
                width: 25,
                height: 25,
            };
            if (title != '') {
                tmp.callout = {
                    content: title,
                    padding: 15,
                    display: "BYCLICK"
                };
            }
            that.data.markers.push(tmp);
            that.data.points.push({
                latitude: latitude,
                longitude: longitude
            });
        }
    },
    shareFn() {
        var api = wx.getStorageSync('api');
        var that = this;
        var path = '/pages/places/places?tag=' + this.data.lastTag + '&api=' + api.api;
        var title = 'Places (' + this.data.lastTagText + ')';
        var imageUrl = '';
        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path;
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title;
            }
            imageUrl = that.data.shareCard.image;
        }
        //reset the sharing card
        that.setData({
            shareCard: null
        });
        return {
            title,
            path,
            imageUrl
        };
    },
    onShareAppMessage() {
        var share = this.shareFn();
        getApp().logShare(share.path, 0);
        return share;
    },
    onShareTimeline() {
        var share = this.shareFn();
        getApp().logShare(share.path, 1);
        return share;
    }
});
