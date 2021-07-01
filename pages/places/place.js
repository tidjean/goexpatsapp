var user = require('../../services/user.js')
var placeService = require('../../services/placeService.js')
var listingService = require('../../services/listingService.js')
var app = getApp()

// article.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        id: 0,
        gal: {},
        markers: [],
        place: null,
        user: "",
        load: true,
        collapse: '',
        classColapseAttending: 'close',
        reviewShare: 0,
        shareReview: 0
    },
    checkNotification() {
        var that = this
        if (that.data.place.owner) {
            wx.getSetting({
                withSubscriptions: true,
                success(res) {
                    if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
                        that.setData({
                            showNoNotification: true
                        })
                    } else {
                        that.setData({
                            showNoNotification: false
                        })
                    }
                    if (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] == 'undefined') {
                        that.setData({
                            askNotification: true
                        })
                    } else {
                        that.setData({
                            askNotification: false
                        })
                    }
                }
            })
        }
    },
    goGroup: function () {
        app.navigate2({
            url: '../page/artipagecle?id=3156'
        })
    },
    showmap: function () {
        var that = this
        wx.openLocation({
            latitude: parseFloat(that.data.place.jr_latitude),
            longitude: parseFloat(that.data.place.jr_longitude),
            scale: 28,
            name: that.data.place.jr_englishname,
            address: that.data.place.jr_localaddress
        })
    },
    makecall: function () {
        wx.makePhoneCall({
            phoneNumber: this.data.place.jr_telephone
        })
    },
    copylocalname: function () {
        wx.setClipboardData({
            data: this.data.place.jr_localname,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copypinyinname: function () {
        wx.setClipboardData({
            data: this.data.place.jr_pinyinname,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copyenglishname: function () {
        wx.setClipboardData({
            data: this.data.place.jr_englishname,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copyMail: function () {
        wx.setClipboardData({
            data: this.data.place.jr_email,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copyWechat: function () {
        wx.setClipboardData({
            data: this.data.place.jr_wechat,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copyPinyinAddress: function () {
        wx.setClipboardData({
            data: this.data.place.jr_englishaddress,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    copyChineseAddress: function () {
        wx.setClipboardData({
            data: this.data.place.jr_localaddress,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    openUrl: function () {
        wx.setClipboardData({
            data: this.data.place.jr_websiteurl,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
        })
    },
    showPicture: function (e) {
        var index = e.currentTarget.dataset.index
        var urls = [];
        this.data.place.pictures.forEach(function (e, i) {
            urls.push(e)
        })
        wx.previewImage({
            current: urls[index], // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    GotoAddress: function (event) {
        var where = event.currentTarget.dataset.where;
        if (where == 'home') {
            where = 'index';
        }
        app.navigate2({
            url: '../' + where + '/' + where
        })
    },
    searchTag: function (event) {
        app.navigate2({
            url: '../places/places?tag=' + event.currentTarget.dataset.value
        })
    },
    goDesc: function () {
        app.navigate2({
            url: '../page/description?id=' + this.data.place.contentid
        })
    },
    goWechatDesc: function () {
        var url = encodeURIComponent(this.data.place.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url
        })
    },
    getPlace: function (id) {
        var that = this
        placeService.getPlace(id, place => {
            place.old_events3 = place.old_events.slice(0, 1)
            that.setData({
                place: place,
                id: id
            })

            if (that.data.place.state == 0) {
                wx.hideShareMenu()
            }

            that.data.markers.push({
                longitude: place.jr_longitude,
                latitude: place.jr_latitude,
                iconPath: '/pictures/infos_icons/here.png'
            })
            that.setData({
                markers: [{
                    longitude: place.jr_longitude,
                    latitude: place.jr_latitude,
                    iconPath: '/pictures/infos_icons/here.png'
                }],
            })
            app.loading(false)

            let i = 0
            numDH()

            function numDH() {
                if (i < 200) {
                    setTimeout(function () {
                        if (that.data.place.userComming.length >= i) {
                            that.setData({
                                likeCount: i,
                            })
                        }
                        if (that.data.place.hits >= i) {
                            that.setData({
                                visiteTotal: i,
                            })
                        }
                        if (that.data.place.reviews.length >= i) {
                            that.setData({
                                reviewsL: i
                            })
                        }

                        i++
                        numDH()
                    }, 10)
                } else {
                    that.setData({
                        likeCount: that.data.place.userComming.length,
                        visiteTotal: that.data.place.hits,
                        reviewsL: that.data.place.reviews.length
                    })
                }
            }

            placeService.getReviews(id, r => {
                that.data.place = {
                    ...that.data.place,
                    ...r
                }
                that.setData({
                    place: that.data.place
                })
            })

            if (that.data.reviewShare > 0) {
                var q = wx.createSelectorQuery()
                q.select('#reviewid-' + that.data.reviewShare).boundingClientRect()
                q.exec((restRect) => {
                    console.log(restRect)
                    wx.pageScrollTo({
                        scrollTop: restRect[0].top,
                        duration: 0,
                    })
                })
            }

            that.collapse()
        })
    },
    edit: function () {
        var that = this
        app.navigate2({
            url: '../addListing/addListing?id=' + that.data.place.contentid
        })
    },
    didi: function () {
        var that = this
        wx.navigateToMiniProgram({
            appId: 'wxaf35009675aa0b2a',
            path: '/pages/index/index?tolat=' + that.data.place.jr_latitude + '&tolng=' + that.data.place.jr_longitude + '&channel=1100000543'
        })
    },
    delete: function () {
        var that = this
        app.showModal({
            title: "MODAL_CONFIRM",
            content: "MODAL_DELETE_CONTENT",
            showCancel: true,
            cancelText: "MODAL_NO",
            confirmText: "MODAL_YES",
            success: function (res) {
                if (res.confirm) {
                    app.callApi({
                        url: 'object=content&action=remove&id=' + that.data.place.contentid,
                        success: function () {
                            app.ln("MODAL_SUCCESS", str => {
                                wx.showToast({
                                    title: str,
                                    icon: 'success',
                                    duration: 2000,
                                    mask: true,
                                    success: function () {
                                        wx.reLaunch({
                                            url: '/pages/index/index',
                                        })
                                    },
                                })
                            })
                        },
                    })
                }
            },
        })
    },
    vote: function (event) {
        var that = this
        app.loading()
        var data = {
            listing_id: this.data.place.id,
            master_id: event.currentTarget.dataset.id
        }

        user.getUser(function (userData) {
            if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                app.loading(false)
                that.setData({
                    login: true
                })
            } else {
                app.callApi({
                    url: 'object=place&action=vote',
                    data: data,
                    method: 'POST',
                    success: function (res) {
                        app.loading()
                        that.getPlace(that.data.place.id)
                        app.showModal({
                            title: "MODAL_THANK_YOU",
                            content: 'MODAL_THANK_YOU_FOR_YOUR_VOTE',
                            confirmText: "MODAL_OK",
                            showCancel: false,
                        })
                    },
                })
            }
        })

    },
    showOldEvent: function () {
        var that = this
        that.data.place.old_events3 = that.data.place.old_events;
        that.setData({
            place: that.data.place
        })
    },
    moment: function () {
        app.navigate2({
            url: '../moment/moment?id=' + this.data.place.id
        })
    },
    manage() {
        var that = this
        wx.showActionSheet({
            itemList: ['Manage Pictures', 'Edit', 'Remove', 'Clear fan list'],
            success: function (res) {
                switch (res.tapIndex) {
                    case 0:
                        app.navigate2({
                            url: '/pages/gallery/gallery?id=' + that.data.place.id,
                        })
                        break;
                    case 1:
                        that.edit()
                        break;
                    case 2:
                        that.delete()
                        break;
                    case 3:
                        that.clearListComming()
                        break;
                }
            }
        })
    },

    planningGo: function () {
        var that = this
        app.loading()

        user.getUser(function (userData) {
            if (userData.account != 'registered') {
                app.loading(false)
                that.setData({
                    login: true
                })
            } else {
                app.callApi({
                    url: 'object=place&action=planningGo&id=' + that.data.place.id,
                    success: function (res) {
                        app.callApi({
                            url: 'object=place&action=getPlanningGoApi&id=' + that.data.place.id,
                            success: function (r) {
                                var place = that.data.place
                                place.userComming = r.data.obj.userComming;
                                place.IUserComming = r.data.obj.IUserComming;
                                that.setData({
                                    place,
                                    likeCount: place.userComming.length
                                })
                                app.loading(false)
                            },
                        })
                    },
                })
            }
        })

    },
    clearListComming: function () {
        var that = this
        app.loading()

        app.callApi({
            url: 'object=place&action=planningGoClean&id=' + that.data.place.id,
            success: function (res) {
                user.getUser(function (userData) {
                    that.getPlace(that.data.place.id, userData.wechatId)
                })
            },
        })
    },
    uncollapseAttending: function () {
        if (this.data.classColapseAttending == 'close') {
            this.setData({
                classColapseAttending: 'open'
            })
        } else {
            this.setData({
                classColapseAttending: 'close'
            })
        }
    },
    like() {
        var that = this
        user.getUser(function (userData) {
            if (userData.uid < 2) {
                that.setData({
                    login: true
                })
            } else {
                app.loading()
                app.callApi({
                    url: 'object=place&action=like&id=' + that.data.place.id,
                    success: function (res) {
                        var tmp = that.data.place;
                        tmp.like = !(tmp.like)
                        that.setData({
                            place: tmp
                        })

                        wx.showToast({
                            title: 'Success',
                            duration: 2000,
                            mask: true,
                        })
                    },
                    complete: function () {
                        app.loading(false)
                    },
                })
            }

        })

    },
    moderations(e) {
        var that = this
        listingService.moderation(that.data.place.id, e.currentTarget.dataset.state, () => {
            that.getPlace(that.data.place.id)
        })
    },
    collapse() {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (typeof restRect != 'undefined' && restRect.length > 0) {
                var h = restRect[0].height
                if (h > 200) {
                    that.setData({
                        collapse: 'collapse'
                    })
                }
            }
        })
    },
    uncollapse() {
        var that = this
        that.setData({
            collapse: ''
        })
    },
    talk() {
        app.navigate2({
            url: '../messages/message?uid=' + this.data.place.created_by,
        })
    },
    goreviews() {
        var q = wx.createSelectorQuery()
        q.select('#reviews').boundingClientRect()
        q.exec((restRect) => {
            wx.pageScrollTo({
                scrollTop: restRect[0].top,
                duration: 0
            })
        })
    },
    promote() {
        app.navigate2({
            url: '/pages/addListing/marketing?m=1&id=' + this.data.place.id
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this

        user.getUser(function (userData) {
            that.setData({
                user: userData
            })
            that.getPlace(options.id)
        })

        if (typeof options.reviewShare) {
            console.log('----', options.reviewShare)
            that.setData({
                reviewShare: options.reviewShare
            })
        }
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {
        this.setData({
            load: false
        })
    },
    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {
        if (!this.data.load) {
            this.getPlace(this.data.place.id)
        }
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {},
    onShareAppMessage: function () {
        var that = this
        var path = '/pages/places/place?id=' + that.data.place.id
        var title = that.data.place.title
        var imageUrl =  that.data.place.pictures[0]

        if (that.data.shareReview > 0) {
            path += '&reviewShare=' + that.data.shareReview
            title = 'Review for :' + that.data.place.title
            for(var i = 0; i < that.data.place.reviews.length; i++) {
                if (that.data.place.reviews[i].id == that.data.shareReview && that.data.place.reviews[i].pictures.length >0) {
                    imageUrl = that.data.place.reviews[i].pictures[0]
                }
            }
        }

        console.log(path)
        return {
            title,
            path,
            imageUrl,
            success: function (res) {},
            fail: function (res) {}
        }
    },

    onShareTimeline: function () {
        var that = this
        return {
            title: that.data.place.title,
            path: '/pages/places/place?id=' + that.data.place.id,
            imageUrl: that.data.place.pictures[0],
            success: function (res) {},
            fail: function (res) {}
        }
    }
})