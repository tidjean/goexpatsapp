import * as eventService from '../../services/eventService'
import * as userService from '../../services/userService'
import { makeImagesResponsive } from '../../services/richTextService'

const app = getApp<IAppOption>()

Page({
    data: {
        event: <EventDef>{},
        gal: {},
        user: <User>{},
        markers: <any>[],
        counterDone: true,
        classColapseAttending: 'close',
        load: true,
        cardId: 0,
        shareCard: { path: '', title: '', image: '' },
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
        let cu = this.selectComponent('#cu-custom')
        cu.share()
    },
    checkNotification() {
        // const that = this
        // if (that.data.event.owner) {
        //     wx.getSetting({
        //         withSubscriptions: true,
        //         success(res) {
        //             if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
        //                 that.setData({
        //                     showNoNotification: true
        //                 })
        //             } else {
        //                 that.setData({
        //                     showNoNotification: false
        //                 })
        //             }
        //             if (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] == 'undefined') {
        //                 that.setData({
        //                     askNotification: true
        //                 })
        //             } else {
        //                 that.setData({
        //                     askNotification: false
        //                 })
        //             }
        //         }
        //     })
        // }
    },
    gotoPlace() {
        app.navigate2({
            url: '/pages/places/place?id=' + this.data.event.location.id
        })
    },
    showPicture(e: WechatMiniprogram.BaseEvent) {
        let index = e.currentTarget.dataset.index
        let medias: WechatMiniprogram.MediaSource[] = [];
        this.data.event.medias.forEach(function (e: MediaDef) {
            medias.push({
                url: e.src || '',
                type: e.type == 'photo' ? 'image' : 'video',
            })
        })
        wx.previewMedia({
            sources: medias,
            current: index
        })
    },
    makecall() {
        wx.makePhoneCall({
            phoneNumber: this.data.event.contact_tel
        })
    },
    copyMail() {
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
    copyWechat() {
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
    openUrl() {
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
    GotoAddress(event: WechatMiniprogram.BaseEvent) {
        let where = event.currentTarget.dataset.where;
        if (where == 'home') {
            where = 'index';
        }
        app.navigate2({
            url: '../' + where + '/' + where
        })
    },
    goWechatDesc() {
        const url = encodeURIComponent(this.data.event.readmoreWechat)
        app.navigate2({
            url: '../page/iframe?url=' + url + '&title=' + this.data.event.title
        })
    },
    showmap() {
        const that = this
        let longitude = Number(that.data.event.location.jr_longitude)
        let latitude = Number(that.data.event.location.jr_latitude)
        wx.openLocation({
            latitude: latitude,
            longitude: longitude,
            scale: 28,
            name: that.data.event.location.name,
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
            success(res) {
                if (res.confirm) {
                    app.callApi({
                        url: 'listings/' + that.data.event.id,
                        method: 'DELETE',
                        success() {
                            app.ln("MODAL_SUCCESS", str => {
                                wx.showToast({
                                    title: str,
                                    icon: 'success',
                                    image: '',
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
            }
        })
    },
    getEvent(id: number) {
        const that = this
        app.callApi({
            url: 'events/' + id,
            success(res: resGoexpatsApi) {
                if (res.data.success) {
                    let markers = [];

                    if (typeof res.data.obj.location != 'undefined' && res.data.obj.location.id > 0) {
                        markers.push({
                            longitude: res.data.obj.location.jr_longitude,
                            latitude: res.data.obj.location.jr_latitude,
                            iconPath: '/pictures/infos_icons/here.png'
                        })
                    }

                    // Ensure introtext images are responsive
                    try {
                        if (res.data.obj && res.data.obj.introtext) {
                            res.data.obj.introtext = makeImagesResponsive(res.data.obj.introtext) as any
                        }
                    } catch (e) {
                        console.error('richText sanitize failed', e)
                    }

                    //test if the current user is the owner
                    res.data.obj.owner = (res.data.obj.created_by == that.data.user.uid) ? 1 : 0

                    // Ensure backward-compatible contact_* fields exist for the template
                    const evt: any = Object.assign({}, res.data.obj);

                    evt.contact_name = evt.contact_name || evt.jr_name || evt.name || '';
                    evt.contact_email = evt.contact_email || evt.jr_emailci || evt.jr_email || evt.email || '';
                    evt.contact_tel = evt.contact_tel || evt.jr_telephoneinf || evt.jr_telephone || evt.telephone || '';
                    evt.contact_wechat = evt.contact_wechat || evt.jr_wechatci || evt.jr_wechat || evt.wechat || '';
                    evt.contact_web = evt.contact_web || evt.jr_web || evt.jr_websiteurl || evt.website || '';

                    that.setData({
                        event: evt,
                        markers: markers,
                    })

                    if (Number(that.data.event.state) != 1) {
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

                    that.collapse()
                } else {
                    app.modalError(res.data.message, true)
                }
            }
        })
    },
    didi() {
        const that = this
        let longitude = that.data.event.location.jr_longitude
        let latitude = that.data.event.location.jr_latitude
        // if (that.data.event.latitude != '' && that.data.event.longitude != '') {
        //     longitude = that.data.event.longitude
        //     latitude = that.data.event.latitude
        // }
        wx.navigateToMiniProgram({
            appId: 'wxaf35009675aa0b2a',
            path: '/pages/index/index?tolat=' + latitude + '&tolng=' + longitude + '&channel=D7Wln'
        })
    },
    planningGo() {
        const that = this
        app.loading()
        // Prefer using the service-level isLoggedIn check to avoid races with cached user data.
        if (!userService.isLoggedIn()) {
            app.loading(false)
            that.setData({ login: true })
            return
        }

        // Toggle like/planning-go status
        app.callApi({
            url: 'events/' + that.data.event.id + '/like',
            method: 'POST',
            success(res: any) {
                app.loading(false)
                try {
                    if (res.data.success && res.data.obj) {
                        const updatedEvent = Object.assign({}, that.data.event, res.data.obj)
                        that.setData({ event: updatedEvent })
                        app.ln(res.data.message || "MODAL_SUCCESS", (msg: string) => {
                            wx.showToast({ title: msg, icon: 'success', duration: 1500 })
                        })
                    } else {
                        that.getEvent(that.data.event.id)
                    }
                } catch (error) {
                    console.error('[event] Error in planningGo success:', error)
                    that.getEvent(that.data.event.id)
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

    manage() {
        const that = this
        that.setData({
            showManageModal: true
        })
    },

    like() {
        const that = this
        // Use the exported isLoggedIn helper to avoid false negatives from uid checks
        const loggedIn = userService.isLoggedIn();

        if (!loggedIn) {
            that.setData({ login: true })
            return
        }

        app.loading()
        app.callApi({
            url: 'events/' + that.data.event.id + '/like',
            method: 'POST',
            success() {
                const tmp = that.data.event;
                tmp.like = !(tmp.like)
                that.setData({ event: tmp })

                app.ln("MODAL_COPIED", str => {
                    wx.showToast({ title: str, icon: 'success', duration: 2000 })
                })
            },
            complete() {
                app.loading(false)
            },
        })
    },
    moderations(e: WechatMiniprogram.BaseEvent) {
        const that = this
        app.loading()
        app.callApi({
            url: 'listings/' + that.data.event.id + '/state?state=' + e.currentTarget.dataset.state,
            method: 'POST',
            success() {
                that.getEvent(that.data.event.id)
                app.loading(false)
            }
        })
    },

    collapse() {
        const that = this
        let q = wx.createSelectorQuery()
        q.select('#desc').boundingClientRect()
        q.exec((restRect) => {
            if (restRect.length > 0 && restRect[0] != null) {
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
    goreviews() {
        let q = wx.createSelectorQuery()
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
        const that = this
        eventService.publish(that.data.event.id, () => {
            that.getEvent(that.data.event.id)
        })
    },
    getReview(fnExec = () => { }) {
        const that = this
        eventService.getReviews(that.data.event.id, r => {
            that.data.event = Object.assign({}, that.data.event, r);
            that.setData({
                event: that.data.event
            })
            fnExec()
        })
        that.collapse()
    },
    onLoad(options) {
        app.onLoad()

        const that = this

        if (typeof options.cardId != 'undefined') {
            that.setData({
                cardId: Number(options.cardId)
            })
        }

        that.setData({
            urlApi: app.globalData.urlApi
        })

        userService.getUser(function (userData) {
            that.setData({
                user: userData,
                customBar: app.globalData.CustomBar
            })
            that.getEvent(Number(options.id))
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
        // If the app just returned from the native media picker, skip the
        // automatic reload to avoid closing modals or resetting component state.
        try {
            const g = getApp()
            const choosing = !!g._choosingMedia
            const last = g._lastChoosingMedia || 0
            if (choosing && (Date.now() - last) < 5000) {
                // Clear the flag and skip reload once
                g._choosingMedia = false
                g._lastChoosingMedia = 0
                return
            }
        } catch (e) {}

        if (!this.data.load) {
            this.getEvent(this.data.event.id)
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
    onReachBottom() {

    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        return app.share()
    },
    onShareTimeline() {
        return app.share()
    }
})