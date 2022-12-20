var user = require('../../services/user.js')
var eventService = require('../../services/eventService.js')

var app = getApp()

Page({
    data: {
        event: null,
        gal: {},
        user: {},
        markers: [],
        user: {},
        event: null,
        counterDone: true,
        classColapseAttending: 'close',
        load: true,
        cardId: 0,
        shareCard: 0
    },
    copyAddress() {
        wx.setClipboardData({
            data: this.data.event.jr_localaddress,
        })
    },
    copyTitle() {
        wx.setClipboardData({
            data: this.data.event.title,
        })
    },
    share() {
        var cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    checkNotification() {
        var that = this
        if (that.data.event.owner) {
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
    gotoPlace: function () {
        app.navigate2({
            url: '/pages/places/place?id=' + this.data.event.location.id
        })
    },
    showPicture: function (e) {
        var index = e.currentTarget.dataset.index
        var medias = [];
        this.data.event.medias.forEach(function (e, i) {
            medias.push({
                url: e.src,
                type: e.type == 'photo' ? 'image' : 'video',
            })
        })
        wx.previewMedia({
            sources: medias,
            current: index
        })
    },
    makecall: function () {
        wx.makePhoneCall({
            phoneNumber: this.data.event.contact_tel
        })
    },
    copyMail: function () {
        wx.setClipboardData({
            data: this.data.event.contact_email,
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
            data: this.data.event.contact_wechat,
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
            data: this.data.event.contact_web,
        })
        app.ln("MODAL_COPIED", str => {
            wx.showToast({
                title: str,
                icon: 'success',
                duration: 2000
            })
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
    goWechatDesc: function () {
        var url = encodeURIComponent(this.data.event.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url
        })
    },
    showmap: function () {
        var that = this
        var longitude = that.data.event.location.jr_longitude
        var latitude = that.data.event.location.jr_latitude
        if (that.data.event.jr_latitude != '' && that.data.event.jr_longitude != '') {
            longitude = that.data.event.jr_longitude
            latitude = that.data.event.jr_latitude
        }
        wx.openLocation({
            latitude: parseFloat(latitude),
            longitude: parseFloat(longitude),
            scale: 28,
            name: that.data.event.location.name,
            // address: that.data.event.location.address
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
                        url: 'content/remove/?id=' + that.data.event.id,
                        success: function (res) {
                            app.ln("MODAL_SUCCESS", str => {
                                wx.showToast({
                                    title: str,
                                    icon: 'success',
                                    image: '',
                                    duration: 2000,
                                    mask: true,
                                    success: function (res) {
                                        wx.reLaunch({
                                            url: '/pages/index/index',
                                        })
                                    },
                                })
                            })
                        },
                    })
                }
            }
        })
    },
    getEvent: function (id) {
        var that = this
        app.callApi({
            url: 'event/get/?id=' + id,
            success: function (res) {
                if (res.data.success) {
                    var markers = [];

                    if (typeof res.data.obj.location != 'undefined' && res.data.obj.location.id > 0) {
                        markers.push({
                            longitude: res.data.obj.location.jr_longitude,
                            latitude: res.data.obj.location.jr_latitude,
                            iconPath: '/pictures/infos_icons/here.png'
                        })
                    } else if (res.data.obj.jr_latitude && res.data.obj.jr_longitude) {
                        markers.push({
                            longitude: res.data.obj.jr_longitude,
                            latitude: res.data.obj.jr_latitude,
                            iconPath: '/pictures/infos_icons/here.png'
                        })
                    }

                    //test if the current user is the owner
                    res.data.obj.owner = (res.data.obj.created_by == that.data.user.uid) ? 1 : 0

                    that.setData({
                        event: res.data.obj,
                        markers: markers,
                    })

                    if (that.data.event.state != 1) {
                        wx.hideShareMenu({})
                    }

                    app.loading(false)

                    //test if owner and has locatiom
                    if (that.data.event.owner && that.data.event.location.id == 0 && that.data.event.jr_localaddress == '') {
                        app.showModal({
                            cancelText: 'MODAL_NO',
                            confirmText: 'MODAL_OK',
                            content: 'EVENT_MODAL_YOU_DONT_HAVE_A_PLACE_EDIT',
                            placeholderText: 'placeholderText',
                            showCancel: true,
                            title: 'EVENT_MODAL_NO_PLACE',
                            success: (result) => {
                                if (result.confirm) {
                                    app.navigate2({
                                        url: '/subpackage_admin/addListing/addListing?id=' + that.data.event.id
                                    })
                                }
                            },
                        })
                    }

                    //GO TO COMMENT POSITION AFTER SHARE
                    that.getReview(() => {
                        setTimeout(() => {
                            if (that.data.cardId > 0) {
                                var q = wx.createSelectorQuery()
                                q.select('#reviewid-' + that.data.cardId).boundingClientRect()
                                q.exec((restRect) => {
                                    wx.pageScrollTo({
                                        scrollTop: restRect[0].top,
                                        duration: 0,
                                    })
                                })
                            }
                        }, 500);
                    })

                    that.collapse()
                } else {
                    app.modalError(res.data.message, true)
                }
            }
        })
    },
    didi: function () {
        var that = this
        var longitude = that.data.event.location.jr_longitude
        var latitude = that.data.event.location.jr_latitude
        if (that.data.event.jr_latitude != '' && that.data.event.jr_longitude != '') {
            longitude = that.data.event.jr_longitude
            latitude = that.data.event.jr_latitude
        }
        wx.navigateToMiniProgram({
            appId: 'wxaf35009675aa0b2a',
            path: '/pages/index/index?tolat=' + latitude + '&tolng=' + longitude + '&channel=D7Wln'
        })
    },
    planningGo: function () {
        var that = this
        app.loading()

        user.getUser(function (userData) {
            if (userData.uid < 2) {
                app.loading(false)

                that.setData({
                    login: true
                })
            } else {
                app.callApi({
                    url: 'event/planningGo/?id=' + that.data.event.id,
                    success: function () {
                        app.callApi({
                            url: 'event/getPlanningGoApi/?id=' + that.data.event.id,
                            success: function () {
                                that.getEvent(that.data.event.id)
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
            url: 'event/planningGoClean/?id=' + this.data.event.id,
            success: function (res) {
                user.getUser(function (userData) {
                    that.getEvent(that.data.event.id, userData.wechatId)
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

    manage() {
        var that = this
        that.setData({
            showManageModal: true
        })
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
                    url: 'event/like/?id=' + that.data.event.id,
                    success: function (res) {
                        var tmp = that.data.event;
                        tmp.like = !(tmp.like)
                        that.setData({
                            event: tmp
                        })

                        var text = '';
                        if (tmp.like) {
                            text = 'Event added to favorite';
                        } else {
                            text = 'Event removed to favorite';
                        }

                        app.ln("MODAL_COPIED", str => {
                            wx.showToast({
                                title: str,
                                icon: 'success',
                                duration: 2000
                            })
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
        app.loading()
        app.callApi({
            url: 'listing/changeState/?id=' + that.data.event.id + '&state=' + e.currentTarget.dataset.state,
            success: function (res) {
                that.getEvent(that.data.event.id)
                app.loading(false)
            }
        })
    },

    collapse() {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (restRect.length > 0 && restRect[0] != null) {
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
    goreviews() {
        var q = wx.createSelectorQuery()
        q.select('#reviews').boundingClientRect()
        q.exec((restRect) => {

            wx.pageScrollTo({
                scrollTop: restRect[0].top,
                duration: 0,
            })
        })
    },
    promote() {
        app.navigate2({
            url: '/subpackage_admin/addListing/marketing?m=1&id=' + this.data.event.id
        })
    },
    publish() {
        var that = this
        eventService.publish(that.data.event.id, () => {
            that.getEvent(that.data.event.id)
        })
    },
    getReview(fnExec = () => {}) {
        var that = this
        eventService.getReviews(that.data.event.id, r => {
            that.data.event = {
                ...that.data.event,
                ...r
            }
            that.setData({
                event: that.data.event
            })
            fnExec()
        })
        that.collapse()
    },
    onLoad: function (options) {
        console.log('id:::', options.id)

        app.onLoad()

        var that = this

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: options.cardId
            })
        }

        that.setData({
            urlApi: app.globalData.urlApi
        })

        user.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getEvent(options.id, userData.wechatId)
        })
    },
    onPageScroll(e) {
        var that = this
        var q = wx.createSelectorQuery()
        q.select('.sticky').boundingClientRect()
        q.exec((restRect) => {
            that.setData({
                sticky: (restRect[0].top <= 0) ? true : false
            })

            if (restRect[0].top <= 0) {
                //sticky
                var q = wx.createSelectorQuery()
                q.select('.stickyDiv').boundingClientRect()
                q.exec((restRect) => {
                    that.setData({
                        stickyHeight: restRect[0].height
                    })
                })
            }
        })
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
            this.getEvent(this.data.event.id)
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
    onReachBottom: function () {

    },
    shareFn() {
        var that = this
        var path = app.getPath()
        var title = that.data.event.title
        var imageUrl = that.data.event.medias[0].src

        if (that.data.shareCard != '' && that.data.shareCard != null) {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: null
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        var share = this.shareFn()
        app.logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        var share = this.shareFn()
        app.logShare(share.path, 1)
        return share
    }
})