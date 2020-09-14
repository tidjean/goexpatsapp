var user = require('../../services/user.js')
var app = getApp()

Page({

        /**
         * 页面的初始数据
         */
        data: {
                event: null,
                gal: {},
                user: {},
                markers: [],
                currentTab: 'infos',
                longTitle: 'short',
                user: {},
                counterDone: true,
                classColapseAttending: 'close',
                load: true
        },
        checkNotification() {
                var that = this
                if (that.data.event.owner) {
                        wx.getSetting({
                                withSubscriptions: true,
                                success(res) {
                                        console.log(res)
                                        if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
                                                console.log('noPermission')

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
        gotoPlace: function (event) {
                app.navigate2({
                        url: '../places/place?id=' + this.data.event.location.id
                })
        },
        tab: function (event) {
                this.setData({
                        currentTab: event.currentTarget.dataset.tab
                })
        },
        postReview: function () {
                app.navigate2({
                        url: '../reviews/review_post?id=' + this.data.event.id
                })
        },
        showPicture: function (e) {
                var urls = [];
                var index = e.currentTarget.dataset.index
                this.data.event.pictures.forEach(function (e, i) {
                        urls.push(e)
                })
                wx.previewImage({
                        current: urls[index], // 当前显示图片的http链接
                        urls: urls // 需要预览的图片http链接列表 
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
                wx.showToast({
                        title: 'Copied.',
                        icon: 'success',
                        duration: 2000
                })
        },
        copyWechat: function () {
                wx.setClipboardData({
                        data: this.data.event.contact_wechat,
                })
                wx.showToast({
                        title: 'Copied.',
                        icon: 'success',
                        duration: 2000
                })
        },
        openUrl: function () {
                wx.setClipboardData({
                        data: this.data.event.contact_web,
                })
                wx.showToast({
                        title: 'Copied.',
                        icon: 'success',
                        duration: 2000
                })
        },
        showmap: function () {
                var that = this
                wx.openLocation({
                        latitude: parseFloat(that.data.event.location.jr_latitude),
                        longitude: parseFloat(that.data.event.location.jr_longitude),
                        scale: 28,
                        name: that.data.event.location.name,
                        address: that.data.event.location.address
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
        goDesc: function () {
                app.navigate2({
                        url: '../page/description?id=' + this.data.place.contentid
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
                wx.openLocation({
                        latitude: parseFloat(that.data.event.location.jr_latitude),
                        longitude: parseFloat(that.data.event.location.jr_longitude),
                        scale: 28,
                        name: that.data.event.location.name,
                        // address: that.data.event.location.address
                })
        },
        addTicket: function (e) {
                var that = this
                var index = e.currentTarget.dataset.ticket;
                if (this.data.event.tickets[index].nb < this.data.event.tickets[index].left) {
                        that.data.event.tickets[index].nb += 1;
                        this.setData({
                                event: that.data.event
                        })
                }
        },
        removeTicket: function (e) {
                var that = this
                var index = e.currentTarget.dataset.ticket;

                if (this.data.event.tickets[index].nb > 1) {
                        this.data.event.tickets[index].nb -= 1;
                        this.setData({
                                event: that.data.event
                        })
                }
        },
        edit: function () {
                var that = this
                app.navigate2({
                        url: '../page/edit?id=' + that.data.event.id
                })
        },
        delete: function () {
                var that = this
                wx.showModal({
                        title: 'confirm',
                        content: 'Are you sure you want to delete this content?',
                        showCancel: true,
                        cancelText: 'No',
                        confirmText: 'Yes',
                        success: function (res) {
                                if (res.confirm) {
                                        app.callApi({
                                                url: 'object=content&action=remove&id=' + that.data.event.id,
                                                success: function (res) {
                                                        wx.showToast({
                                                                title: 'Success',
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
                                                },
                                        })
                                }
                        },
                        fail: function (res) {},
                        complete: function (res) {},
                })
        },
        getEvent: function (id) {
                var that = this
                app.callApi({
                        url: 'object=event&action=get&id=' + id,
                        success: function (res) {
                                if (res.data.success) {
                                        var markers = [];
                                        markers.push({
                                                longitude: res.data.obj.location.jr_longitude,
                                                latitude: res.data.obj.location.jr_latitude,
                                                iconPath: '/pictures/infos_icons/here.png'

                                        })
                                        that.setData({
                                                event: res.data.obj,
                                                markers: markers,
                                        })

                                        if (that.data.event.state == 0) {
                                                wx.hideShareMenu({})
                                        }

                                        app.loading(false)


                                        let i = 0
                                        numDH()

                                        function numDH() {
                                                if (i < 200 && that.data.counterDone) {
                                                        setTimeout(function () {
                                                                if (that.data.event.userComming.length >= i) {
                                                                        that.setData({
                                                                                likeCount: i,
                                                                        })
                                                                }
                                                                if (that.data.event.hits >= i) {
                                                                        that.setData({
                                                                                visiteTotal: i,
                                                                        })
                                                                }
                                                                if (that.data.event.comments.length >= i) {
                                                                        that.setData({
                                                                                reviewsL: i
                                                                        })
                                                                }

                                                                i++
                                                                numDH()
                                                        }, 10)
                                                } else {
                                                        that.setData({
                                                                counterDone: false,
                                                                likeCount: that.data.event.userComming.length,
                                                                visiteTotal: that.data.event.hits,
                                                                reviewsL: that.data.event.comments.length
                                                        })
                                                }
                                        }
                                        that.collapse()
                                } else {
                                        wx.showModal({
                                                title: 'Error',
                                                content: res.data.message,
                                                showCancel: false,
                                                confirmText: 'Ok',
                                                success: function (res) {
                                                        wx.redirectTo({
                                                                url: '../index/index',
                                                        })
                                                },
                                        })
                                }
                        }
                })
        },
        didi: function () {
                var that = this
                app.navigate2MiniProgram({
                        appId: 'wxaf35009675aa0b2a',
                        path: '/pages/index/index?tolat=' + that.data.event.location.jr_latitude + '&tolng=' + that.data.event.location.jr_longitude + '&channel=D7Wln'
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
                                        url: 'object=event&action=planningGo&id=' + that.data.event.id,
                                        success: function (res) {
                                                var userData = user.getUser(function (userData) {
                                                        that.getEvent(that.data.event.id)
                                                })
                                        },
                                })
                        }
                })
        },

        clearListComming: function () {
                var that = this
                wx.showLoading({
                        title: 'Loading ....',
                        mask: true
                })
                wx.showNavigationBarLoading()

                app.callApi({
                        url: 'object=event&action=planningGoClean&id=' + this.data.event.id,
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
                wx.showActionSheet({
                        itemList: ['Manage Pictures', 'Edit', 'Remove', 'Clear attending list'],
                        success: function (res) {
                                switch (res.tapIndex) {
                                        case 0:
                                                app.navigate2({
                                                        url: '/pages/gallery/gallery?id=' + that.data.event.id,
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

        like() {
                var that = this
                user.getUser(function (userData) {
                        if (userData.uid < 2) {
                                that.setData({
                                        login: true
                                })
                        } else {
                                wx.showLoading({
                                        title: 'Loading ....',
                                        mask: true
                                })
                                wx.showNavigationBarLoading()
                                app.callApi({
                                        url: 'object=event&action=like&id=' + that.data.event.id,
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
                                                wx.showToast({
                                                        title: 'Success',
                                                        duration: 2000,
                                                        mask: true,
                                                })
                                        },
                                        complete: function (res) {
                                                wx.hideLoading()
                                                wx.hideNavigationBarLoading()
                                        },
                                })
                        }
                })

        },
        moderations(e) {
                var that = this
                app.loading()
                app.callApi({
                        url: 'object=listing&action=changeState&id=' + that.data.event.id + '&state=' + e.currentTarget.dataset.state,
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
                        if (restRect.length > 0) {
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
        /**
         * 生命周期函数--监听页面加载
         */
        onLoad: function (options) {
                console.log('id:::', options.id)
                var that = this

                var urls = [
                        app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_content-1.jpg',
                        app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_content2.jpg'
                ]
                app.demo(urls, 'content')

                wx.showNavigationBarLoading()

                that.setData({
                        urlApi: app.globalData.urlApi
                })

                user.getUser(function (userData) {
                        that.setData({
                                user: userData
                        })
                        that.getEvent(options.id, userData.wechatId)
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

        /**
         * 用户点击右上角分享
         */
        onShareAppMessage: function () {
                return {
                        title: this.data.event.title,
                        path: '/pages/events/event?id=' + this.data.event.id,
                        imageUrl: this.data.event.pictures[0],
                        success: function (res) {},
                        fail: function (res) {}
                }
        },
        onShareTimeline: function () {
                return {
                        title: this.data.event.title,
                        path: '/pages/events/event?id=' + this.data.event.id,
                        imageUrl: this.data.event.pictures[0],
                        success: function (res) {},
                        fail: function (res) {}
                }
        }
})