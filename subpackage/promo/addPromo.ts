import * as promoService from '../../services/promoService'
import * as listingService from '../../services/listingService'
import * as userService from '../../services/userService'
let app = getApp<IAppOption>()

Page({

    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        ln: {},
        promo: {
            id: 0,
            lid: 0,
            special: 'offert',
            options: <any>[],
            quantity: '',
            image: '',
            expire: '',
            title: '',
            conditions: '',
            listing: {
                id: 0,
                title: '',
                type: '',
                image: ''
            },
            related_entry: '',
            matrices: <any>[],
            uniq: false
        },
        listing: {
            id: 0,
            title: '',
            type: '',
            image: ''
        },
        roles: <any>[],
        timesearch: 0,
        showUserModal: false,
        displayContent: false
    },
    formSubmit() {
        var that = this
        var promo = that.data.promo

        var fields = []
        if (typeof promo.title == 'undefined' || promo.title == '') {
            fields.push('title')
        }
        if (typeof promo.expire == 'undefined' || promo.expire == '') {
            fields.push('expire')
        }
        if (typeof promo.image == 'undefined' || promo.image === '') {
            fields.push('Media')
        }

        if (typeof promo.options[0].conditions == 'undefined' || promo.options[0].conditions == '' && (typeof promo.options[1].conditions == 'undefined' || promo.options[1].conditions == '')) {
            fields.push('conditions')
        }

        if (fields.length > 0) {
            app.ln(['MODAL_ERROR', "MODAL_INPUTS_FIELDS"], strs => {
                app.showModal({
                    title: strs[0],
                    content: strs[1],
                    confirmText: "MODAL_OK",
                    showCancel: false,
                })
            }, [
                [],
                [fields.join(', ')]
            ])
        } else {
            promo.lid = that.data.listing.id

            if (typeof promo.image == 'object') {
                promo.image = promo.image[0]
            }

            promo.expire = promo.expire.replace(/\//g, '-')
            promoService.save(promo, () => {
                wx.reLaunch({
                    url: '/subpackage/promo/promos'
                })
            })
        }
    },
    // inputChange(e: WechatMiniprogram.Input) {
    //     var that = this
    //     var field: keyof typeof that.data.promo = e.currentTarget.dataset.field
    //     var value = e.detail.value
    //     var promo: typeof that.data.promo = { ...that.data.promo } as typeof that.data.promo // Add type assertion to fix the problem
    //     promo[field] = value
    //     that.setData({
    //         promo
    //     })
    // },

    // create a fonction that can change the value of the promo object field
    inputChange(e: WechatMiniprogram.Input) {
        var that = this
        var field = e.currentTarget.dataset.field
        var value = e.detail.value
        var promo = <any>that.data.promo  // Explicitly define the type of promo object
        if (field in promo) {
            promo[field] = value
        }
        that.setData({
            promo
        })
    },
    onChangeOption(e: WechatMiniprogram.Input) {
        var that = this
        var field = e.currentTarget.dataset.field
        var value = e.detail.value
        var index = e.currentTarget.dataset.index
        var promo = that.data.promo
        promo.options[index][field] = value
        that.setData({
            promo
        })
    },
    uniq(e: WechatMiniprogram.SwitchChange) {
        var promo = this.data.promo
        promo.uniq = e.detail.value
        this.setData({
            promo
        })
    },
    onConfirmCalendar(e: any) {
        var that = this
        var promo = that.data.promo
        const d1 = new Date(e.detail)
        const r = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate()
        promo.expire = r
        that.setData({
            showCalendar: false,
            promo
        })
    },
    openCalendar() {
        var that = this
        var promo = that.data.promo
        var d = new Date()
        if (promo.expire == '') {
            d = new Date()
        } else {
            d = new Date(promo.expire)
        }

        //display d.getTime() in logs
        let defaultDate = d.getTime()
        that.setData({
            showCalendar: true,
            defaultDate
        })
    },
    changeSpecial(e: WechatMiniprogram.RadioGroupChange) {
        var value = e.detail.value
        var promo = this.data.promo
        promo.special = value
        if (promo.options.length == 1) {
            promo.options = this.data.roles
        }

        this.setData({
            promo
        })
    },
    showContent() {
        this.setData({
            displayContent: true
        })
    },
    search(e: WechatMiniprogram.Input) {
        var that = this
        var timesearch = Date.now()
        that.setData({
            searching: true,
            timesearch
        })
        app.loading()
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events'])
            that.setData({
                results: r,
                query: e.detail.value
            })
            if (this.data.timesearch == timesearch) {
                that.setData({
                    searching: false
                })
            }
            app.loading(false)
        })
    },
    selectListing(e: WechatMiniprogram.Touch) {
        var that = this
        var item = e.currentTarget.dataset.val

        that.setData({
            listing: item,
            displayContent: false
        })
    },
    createPlace() {
        wx.reLaunch({
            url: "/subpackage_admin/addListing/addListing?type=place"
        })
    },
    createEvent() {
        wx.reLaunch({
            url: "/subpackage_admin/addListing/addListing?type=event"
        })
    },
    addPicture() {
        var that = this
        app.globalData.isChoosingImage = true

        wx.chooseMedia({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            mediaType: ['image'],
            success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
                app.globalData.isChoosingImage = false

                var check = app.checkImageExtension(res.tempFiles[0].tempFilePath)
                if (check) {
                    var promo = that.data.promo
                    promo.image = res.tempFiles[0].tempFilePath
                    that.setData({
                        promo
                    })
                } else {
                    app.showModal({
                        title: "MODAL_INCORRECT_FORMAT",
                        content: "MODAL_SELECT_IMAGE",
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    })
                }
            }
        })
    },
    addUser() {
        var that = this
        app.loading()
        var url = 'promo/getAddUserQRCode/?id=' + that.data.promo.id

        app.callApi({
            url,
            success(res: any) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.url]
                })
                app.loading(false)
            }
        })
    },
    removeUser(e: WechatMiniprogram.Touch) {
        var that = this
        var id = e.currentTarget.dataset.id

        app.showModal({
            title: 'TICKET_REMOVE',
            content: 'TICKET_ARE_YOU_SURE',
            showCancel: true,
            cancelText: 'TICKET_NO',
            confirmText: 'TICKET_YES',
            success(res) {
                if (res.confirm) {
                    app.loading()
                    app.callApi({
                        url: 'promo/removeUser/?id=' + that.data.promo.id + '&uid=' + id,
                        success() {
                            app.loading(false)
                            app.refresh()
                        }
                    })
                }
            }
        })
    },
    goExplication() {
        var urlApi = app.globalData.urlApi
        var domane = encodeURIComponent(urlApi + '/promo-explain')
        app.navigate2({
            url: '/pages/page/iframe?url=' + domane,
        })
    },
    goTAndC() {
        var urlApi = app.globalData.urlApi
        var domane = encodeURIComponent(urlApi + '/tickets-terms-promo')
        app.navigate2({
            url: '/pages/page/iframe?url=' + domane,
        })
    },
    ShowsearchUser() {
        this.setData({
            showUserModal: true
        })
    },
    searchUser(e: WechatMiniprogram.Input) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e: WechatMiniprogram.Touch) {
        var that = this
        var uid = e.currentTarget.dataset.val
        promoService.changeOwner(that.data.promo.id, uid, () => {
            promoService.get(that.data.promo.id, promo => {
                that.setData({
                    promo,
                })
                app.loading(false)
                that.onClose()
            })
        })
    },
    onClose() {
        this.setData({
            showUserModal: false,
            showCalendar: false
        })
    },
    noneTap: () => function () { },
    onLoad(options) {
        var that = this
        app.onLoad()

        userService.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)
                that.setData({
                    login: true
                })
            } else {
                that.setData({
                    user
                })

                if (!user.isAdmin && !user.isCityManager) {
                    userService.getContent(user.uid, resC => {
                        that.setData({
                            results: resC.entries.places
                        })
                    })
                }
            }
        })

        promoService.getRoles(roles => {
            that.setData({
                roles
            })

            //get the matrix information
            if (typeof options.id != 'undefined') {
                promoService.get(parseInt(options.id), promo => {
                    that.setData({
                        promo,
                        listing: promo.listing,
                        displayContent: false
                    })
                })
            } else {
                var promo = that.data.promo
                promo.options = roles
                that.setData({
                    promo
                })

                if (typeof options.lid != 'undefined') {
                    var promo = that.data.promo
                    promo.related_entry = options.lid // Convert options.lid to a number
                    promo.matrices = []
                    that.setData({
                        promo
                    })
                    listingService.get(parseInt(options.lid), obj => { // Pass the converted number as an argument
                        that.setData({
                            listing: obj,
                            displayContent: false
                        })
                    })
                } else {
                    that.setData({
                        displayContent: true
                    })
                }
            }
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})