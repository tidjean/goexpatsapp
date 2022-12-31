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
        cardId: 0,
        shareCard: 0,
        showManageModal: false,
        sticky: false,
        stickyHeight: 0,
        customBar: 0,
        modalWifi: false,
        wifiSelectedIndex: -1,
        wifiList: [],
        ln: {}
    },
    copyTitle() {
        wx.setClipboardData({
            data: this.data.place.title,
        })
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
        var medias = [];
        this.data.place.medias.forEach(function (e, i) {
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
            url: '/pages/places/places?tag=' + event.currentTarget.dataset.value
        })
    },
    goWechatDesc: function () {
        var url = encodeURIComponent(this.data.place.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url
        })
    },
    getPlace: function (id = 0) {
        var that = this
        if (id == 0) {
            id = that.data.place.id
        }
        placeService.getPlace(id, place => {
            place.old_events3 = place.old_events.slice(0, 1)
            place.owner = (place.created_by == that.data.user.uid) ? 1 : 0
            that.setData({
                place: place,
                id: id
            })

            if (that.data.place.state != 1) {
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
        })
    },
    getReview(fnExec = () => {}) {
        var that = this
        placeService.getReviews(that.data.place.id, r => {
            that.data.place = {
                ...that.data.place,
                ...r
            }
            that.setData({
                place: that.data.place
            })
            fnExec()
        })
        that.collapse()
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
                        url: 'content/remove/?id=' + that.data.place.contentid,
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
    voteFn: function () {
        placeService.vote(this.data.place.id, this.data.place.votes.id)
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
            url: '/subpackage/moment/moment?id=' + this.data.place.id
        })
    },
    manage() {
        var that = this
        that.setData({
            showManageModal: true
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
                    url: 'place/planningGo/?id=' + that.data.place.id,
                    success: function () {
                        that.getPlace(that.data.place.id)
                    },
                })
            }
        })

    },
    clearListComming: function () {
        var that = this
        app.loading()

        app.callApi({
            url: 'place/planningGoClean/?id=' + that.data.place.id,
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
                    url: 'place/like/?id=' + that.data.place.id,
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
            if (typeof restRect != 'undefined' && typeof restRect[0] != 'undefined' && restRect[0] != null && typeof restRect[0].height != 'undefined' && restRect.length > 0) {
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
            url: '/subpackage/messages/message?uid=' + this.data.place.created_by,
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
            url: '/subpackage_admin/addListing/marketing?m=1&id=' + this.data.place.id
        })
    },
    share() {
        var cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        var that = this
        placeService.publish(that.data.place.id, () => {
            that.getPlace()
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
    insertWifi() {
        var that = this
        app.loading()
        wx.startWifi({
            success() {
                wx.getWifiList({
                    success: () => {
                        that.setData({
                            modalWifi: true
                        })
                        app.loading(false)
                    },
                    fail(res) {
                        wx.showModal({
                            confirmText: 'MODAL_OK',
                            content: res.errMsg,
                            showCancel: false,
                            title: 'MODAL_ERROR',
                            success: () => {
                                that.setData({
                                    modalWifi: false
                                })
                            }
                        })
                    }
                })
            },
        })

        wx.onGetWifiList((res) => {
            var wifiList = []
            res.wifiList.forEach(element => {
                if (element.ssid != '' && !wifiList.includes(element.SSID)) {
                    wifiList.push(element.SSID)
                }
            })
            this.setData({
                wifiList
            })
        })
    },
    wifiPickerChange(e) {
        this.setData({
            wifiSelectedIndex: e.detail.value
        })
    },
    addWifi(e) {
        let that = this
        let ssid = that.data.wifiList[e.detail.value.ssid]
        let password = e.detail.value.password
        if (ssid == '' || password == '') {
            app.showModal({
                confirmText: 'MODAL_OK',
                content: 'PLACE_WIFI_ERROR_INPUT_SSID_PASSWORD',
                showCancel: false,
                title: 'MODAL_ERROR'
            })
        } else {
            wx.connectWifi({
                SSID: ssid,
                password: password,
                forceNewApi: true,
                success() {
                    placeService.saveWifi(that.data.place.id, ssid, password, () => {
                        wx.showToast({
                            title: 'Success',
                        })
                        that.setData({
                            modalWifi: false
                        })

                        //update 
                        place = that.data.place
                        place.wifi = {
                            ssid,
                            password
                        }
                        that.setData(
                            place
                        )
                    })
                },
                fail(res) {
                    app.showModal({
                        confirmText: 'MODAL_OK',
                        content: res.errMsg,
                        showCancel: false,
                        title: 'MODAL_ERROR'
                    })
                    that.setData({
                        modalWifi: false
                    })
                },
            })
        }
    },
    connectWifi() {
        var that = this
        wx.setClipboardData({
            data: this.data.place.wifi.password,
        })

        app.showModal({
            confirmText: 'MODAL_OK',
            content: 'MODAL_PLACE_EXPLAIN_WIFI_CONNECT',
            extra: " SSID:" + that.data.place.wifi.ssid,
            showCancel: false,
            title: 'MODAL_INFO',
            success: () => {
                wx.startWifi({
                    success() {
                        wx.connectWifi({
                            SSID: that.data.place.wifi.ssid,
                            password: that.data.place.wifi.password,
                            maunal: true
                        })
                    }
                })
            }
        })
    },
    onLoad: function (options) {
        var that = this
        app.onLoad()

        user.getUser(userData => {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getPlace(options.id)
        })

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: options.cardId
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
    shareFn() {
        var that = this
        var path = app.getPath()
        var title = that.data.place.title
        var imageUrl = that.data.place.medias[0].src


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
    onShareAppMessage: function () {
        return this.shareFn()
    },
    onShareTimeline: function () {
        return this.shareFn()
    }
})