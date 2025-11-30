import * as user from '../../services/userService'
import * as placeService from '../../services/placeService.js'
import { makeImagesResponsive } from '../../services/richTextService'
import * as listingService from '../../services/listingService.js'
const app = getApp<IAppOption>()

// article.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        id: 0,
        gal: {},
        markers: [] as {
            longitude: number,
            latitude: number,
            iconPath: string
        }[],
        place: <PlaceDef>{},
        user: <User>{},
        load: true,
        collapse: '',
        classColapseAttending: 'close',
    },
    goGroup() {
        app.navigate2({
            url: '../page/artipagecle?id=3156'
        })
    },
    showmap() {
        const that = this
        wx.openLocation({
            latitude: Number(that.data.place.jr_latitude),
            longitude: Number(that.data.place.jr_longitude),
            scale: 28,
            name: that.data.place.jr_englishname,
            address: that.data.place.jr_localaddress,
            complete(res) {
                // response intentionally ignored in UI flow
            }
        })
    },
    makecall() {
        wx.makePhoneCall({
            phoneNumber: this.data.place.jr_telephone
        })
    },
    copylocalname() {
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
    copypinyinname() {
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
    copyenglishname() {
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
    copyMail() {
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
    copyWechat() {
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
    copyPinyinAddress() {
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
    copyChineseAddress() {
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
    openUrl() {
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
    showPicture(e: any) {
        let index = e.currentTarget.dataset.index;
        let medias: { url: string; type: string; }[] = [];
        this.data.place.medias.forEach(function (e: any) {
            medias.push({
                url: e.src,
                type: e.type == 'photo' ? 'image' : 'video',
            });
        });
        wx.previewMedia({
            sources: medias as any[],
            current: index
        });
    },
    GotoAddress(event: any) {
        let where = event.currentTarget.dataset.where;
        if (where == 'home') {
            where = 'index';
        }
        app.navigate2({
            url: '../' + where + '/' + where
        })
    },
    searchTag(event: any) {
        app.navigate2({
            url: '/pages/places/places?tag=' + event.currentTarget.dataset.value
        })
    },
    goWechatDesc() {
        const url = encodeURIComponent(this.data.place.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url + '&title=' + this.data.place.title
        })
    },
    getPlace(id = 0) {
        const that = this
        if (id == 0) {
            id = that.data.place.id
        }
        placeService.getPlace(id, (place: PlaceDef) => {
            // Ensure introtext images are responsive (images come from API as HTML or nodes)
            try {
                if (place && place.introtext) {
                    place.introtext = makeImagesResponsive(place.introtext) as any
                }
            } catch (e) {
                console.error('richText sanitize failed', e)
            }
            place.old_events3 = place.old_events.slice(0, 1)
            place.owner = (place.created_by == that.data.user.uid) ? 1 : 0
            // Ensure each attending user has a precomputed background CSS string
            that.computeUserCommingBg(place)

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
                        let q = wx.createSelectorQuery()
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
    getReview(fnExec = () => { }) {
        const that = this
        placeService.getReviews(that.data.place.id, (r) => {
            that.data.place = Object.assign({}, that.data.place, r);
            // Recompute background images for any user lists merged into place
            that.computeUserCommingBg(that.data.place)
            that.setData({
                place: that.data.place
            })
            fnExec()
        })
        that.collapse()
    },
    didi() {
        const that = this
        wx.navigateToMiniProgram({
            appId: 'wxaf35009675aa0b2a',
            path: '/pages/index/index?tolat=' + that.data.place.jr_latitude + '&tolng=' + that.data.place.jr_longitude + '&channel=1100000543'
        })
    },
    delete() {
        const that = this
        app.showModal({
            title: "MODAL_CONFIRM",
            content: "MODAL_DELETE_CONTENT",
            showCancel: true,
            cancelText: "MODAL_NO",
            confirmText: "MODAL_YES",
            success: (res) => {
                if (res.confirm) {
                    app.callApi({
                        url: 'listings/' + that.data.place.id,
                        method: 'DELETE',
                        success() {
                            app.ln("MODAL_SUCCESS", str => {
                                wx.showToast({
                                    title: str,
                                    icon: 'success',
                                    duration: 2000,
                                    mask: true,
                                    success() {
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
    voteFn() {
        placeService.vote(this.data.place.id, this.data.place.votes.id)
    },
    showOldEvent() {
        const that = this
        that.data.place.old_events3 = that.data.place.old_events;
        that.setData({
            place: that.data.place
        })
    },
    moment() {
        app.navigate2({
            url: '/subpackage/moment/moment?id=' + this.data.place.id
        })
    },
    manage() {
        const that = this
        that.setData({
            showManageModal: true
        })
    },

    planningGo() {
        const that = this
        app.loading()
        // Prefer exported isLoggedIn check to avoid race conditions and false negatives
        if (!user.isLoggedIn()) {
            app.loading(false)
            that.setData({ login: true })
            return
        }

        // Toggle like/planning-go status
        app.callApi({
            url: 'places/' + that.data.place.id + '/like',
            method: 'POST',
            success(res: any) {
                app.loading(false)
                try {
                    if (res.data.success && res.data.obj) {
                        const updatedPlace = Object.assign({}, that.data.place, res.data.obj)
                        that.setData({ place: updatedPlace })
                        app.ln(res.data.message || "MODAL_SUCCESS", (msg: string) => {
                            wx.showToast({ title: msg, icon: 'success', duration: 1500 })
                        })
                    } else {
                        that.getPlace(that.data.place.id)
                    }
                } catch (error) {
                    console.error('[place] Error in planningGo success:', error)
                    that.getPlace(that.data.place.id)
                }
            },
            fail() {
                app.loading(false)
                wx.showToast({ title: 'Error updating status', icon: 'none' })
            }
        })

    },
    clearListComming() {
        // Note: planning-go-clean endpoint no longer exists in backend
        // This feature has been disabled as the endpoint was not migrated to Laravel API
        const that = this
        app.loading(false)
        wx.showToast({
            title: 'Feature not available',
            icon: 'none',
            duration: 2000
        })
    },
    uncollapseAttending() {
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
        const that = this
        // Synchronous auth check
        if (!user.isLoggedIn()) {
            that.setData({ login: true })
            return
        }

        app.loading()
        app.callApi({
            url: 'places/' + that.data.place.id + '/like',
            method: 'POST',
            success() {
                const tmp = that.data.place;
                tmp.like = !(tmp.like)
                that.setData({ place: tmp })

                wx.showToast({ title: 'Success', duration: 2000, mask: true })
            },
            complete() { app.loading(false) },
        })

    },
    moderations(e: WechatMiniprogram.BaseEvent) {
        const that = this
        listingService.moderation(that.data.place.id, e.currentTarget.dataset.state, () => {
            that.getPlace(that.data.place.id)
        })
    },
    collapse() {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (typeof restRect != 'undefined' && typeof restRect[0] != 'undefined' && restRect[0] != null && typeof restRect[0].height != 'undefined' && restRect.length > 0) {
                let h = restRect[0].height
                if (h > 200) {
                    that.setData({
                        collapse: 'collapse'
                    })
                }
            }
        })
    },
    uncollapse() {
        const that = this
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
        let q = wx.createSelectorQuery()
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
        let cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    publish() {
        const that = this
        placeService.publish(that.data.place.id, () => {
            that.getPlace()
        })
    },
    onPageScroll() {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('.sticky').boundingClientRect()
        q.exec((restRect) => {
            that.setData({
                sticky: (restRect[0].top <= 0) ? true : false
            })

            if (restRect[0].top <= 0) {
                //sticky
                let q = wx.createSelectorQuery()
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
        const that = this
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
            let wifiList = <any>[]
            res.wifiList.forEach(element => {
                if (element.SSID != '' && !wifiList.includes(element.SSID)) {
                    wifiList.push(element.SSID)
                }
            })
            this.setData({
                wifiList
            })
        })
    },
    wifiPickerChange(e: WechatMiniprogram.PickerChange) {
        const selectedIndex = e.detail.value[0] as unknown as number;
        this.setData({
            wifiSelectedIndex: selectedIndex
        });
    },
    addWifi(e: WechatMiniprogram.FormSubmit) {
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
                        let place = that.data.place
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
        const that = this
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
    onLoad(options) {
        const that = this
        app.onLoad()

        user.getUser(userData => {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getPlace(Number(options.id))
        })

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: parseInt(options.cardId || '0') // Fix: Convert options.cardId to number
            })
        }

        that.checkNotification()
    },

    checkNotification() {
        const that = this
        if (that.data.place && that.data.place.owner) {
            wx.getSetting({
                withSubscriptions: true,
                success(res) {
                    const subSettings = res.subscriptionsSetting || {}
                    const commentKey = getApp<IAppOption>().globalData.subscription['comment_received']
                    const messageKey = getApp<IAppOption>().globalData.subscription['message']

                    if (subSettings.mainSwitch == false || (typeof subSettings[commentKey] != 'undefined' && subSettings[messageKey] == 'reject')) {
                        that.setData({ showNoNotification: true })
                    } else {
                        that.setData({ showNoNotification: false })
                    }

                    if (typeof subSettings[commentKey] == 'undefined') {
                        that.setData({ askNotification: true })
                    } else {
                        that.setData({ askNotification: false })
                    }
                }
            })
        }
    },

    // Ensure every user in place.userComming has a precomputed `bg` style
    computeUserCommingBg(place: any) {
        if (!place) return
        if (!Array.isArray(place.userComming)) return
        place.userComming.forEach((u: any) => {
            // prefer normalized userImg, then avatar, then a local anonymous fallback
            const img = (u && (u.userImg || u.avatar)) ? (u.userImg || u.avatar) : '/pictures/profile/anonymous.png'
            u.userImg = u.userImg || u.avatar || img
            u.bg = 'background-image:url(' + img + ');'
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
        this.setData({
            load: false
        })
    },
    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        // If we just returned from the native media picker, skip reload to
        // avoid closing open modals (chooseMedia opens the system picker which
        // triggers onShow when the app returns).
        try {
            const g = getApp()
            const choosing = !!g._choosingMedia
            const last = g._lastChoosingMedia || 0
            if (choosing && (Date.now() - last) < 5000) {
                g._choosingMedia = false
                g._lastChoosingMedia = 0
                return
            }
        } catch (e) {}

        if (!this.data.load) {
            this.getPlace(this.data.place.id)
        }
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() { },
    onShareAppMessage() {
        return app.share()
    },
    onShareTimeline() {
        return app.share()
    }
})