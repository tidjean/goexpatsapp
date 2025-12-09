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
        const that = this
        let promo = that.data.promo

        let fields = []
        if (typeof promo.title == 'undefined' || promo.title == '') {
            fields.push('title')
        }
        if (typeof promo.expire == 'undefined' || promo.expire == '') {
            fields.push('expire')
        }
        if (typeof promo.image == 'undefined' || promo.image === '') {
            fields.push('Media')
        }

        // Ensure there is at least one non-empty conditions value in options
        let hasCondition = false
        if (promo.options && promo.options.length > 0) {
            for (let i = 0; i < promo.options.length; i++) {
                let opt = promo.options[i]
                if (opt && typeof opt.conditions !== 'undefined' && opt.conditions !== '') {
                    hasCondition = true
                    break
                }
            }
        }
        if (!hasCondition) {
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
            // Guard against missing `listing` object
            promo.lid = (that.data.listing && typeof that.data.listing.id !== 'undefined') ? that.data.listing.id : 0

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
    //     const that = this
    //     let field: keyof typeof that.data.promo = e.currentTarget.dataset.field
    //     let value = e.detail.value
    //     let promo: typeof that.data.promo = { ...that.data.promo } as typeof that.data.promo // Add type assertion to fix the problem
    //     promo[field] = value
    //     that.setData({
    //         promo
    //     })
    // },
    DelImg() {
        const that = this
        app.globalData.isChoosingImage = true

        wx.chooseMedia({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            mediaType: ['image'],
            success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
                app.globalData.isChoosingImage = false

                const tempPath = res.tempFiles[0].tempFilePath
                const check = app.checkImageExtension(tempPath)
                if (check) {
                    // Upload the image to the server via promoService and set returned image
                    promoService.addPicture(that.data.promo.id, tempPath, (resp: any) => {
                        let newImage: any = ''
                        if (typeof resp === 'string') {
                            newImage = resp
                        } else if (resp && (resp.url || resp.path || resp.image)) {
                            newImage = resp.url || resp.path || resp.image
                        } else {
                            newImage = resp
                        }

                        // If promo exists on the server, reload it to get updated data (including the image)
                        if (that.data.promo && that.data.promo.id && that.data.promo.id > 0) {
                            app.loading()
                            promoService.get(that.data.promo.id, (freshPromo: any) => {
                                that.setData({
                                    promo: freshPromo
                                })
                                app.loading(false)
                            })
                        } else {
                            // unsaved promo: update locally
                            let promo = that.data.promo
                            promo.image = newImage
                            that.setData({ promo })
                        }
                    })
                } else {
                    app.showModal({
                        title: "MODAL_INCORRECT_FORMAT",
                        content: "MODAL_SELECT_IMAGE",
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    })
                }
            },
            fail() {
                app.globalData.isChoosingImage = false
            }
        })
    },

    // create a fonction that can change the value of the promo object field
    inputChange(e: WechatMiniprogram.Input) {
        const that = this
        let field = e.currentTarget.dataset.field
        let value = e.detail.value
        let promo = <any>that.data.promo  // Explicitly define the type of promo object
        if (field in promo) {
            promo[field] = value
        }
        that.setData({
            promo
        })
    },
    onChangeOption(e: WechatMiniprogram.Input) {
        const that = this
        let field = e.currentTarget.dataset.field
        let value = e.detail.value
        let index = e.currentTarget.dataset.index
        let promo = that.data.promo
        // Ensure the option exists before assigning
        if (!promo.options) {
            promo.options = []
        }
        if (typeof promo.options[index] === 'undefined') {
            // initialize missing option slot with an object
            promo.options[index] = { id: 0, conditions: '', price: '', gid: 0 }
        }
        promo.options[index][field] = value
        that.setData({
            promo
        })
    },
    uniq(e: WechatMiniprogram.SwitchChange) {
        let promo = this.data.promo
        promo.uniq = e.detail.value
        this.setData({
            promo
        })
    },
    onConfirmCalendar(e: any) {
        const that = this
        let promo = that.data.promo
        const d1 = new Date(e.detail)
        const r = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate()
        promo.expire = r
        that.setData({
            showCalendar: false,
            promo
        })
    },
    openCalendar() {
        const that = this
        let promo = that.data.promo
        let d = new Date()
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
        let value = e.detail.value
        let promo = this.data.promo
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
        const that = this
        let timesearch = Date.now()
        that.setData({
            searching: true,
            timesearch
        })
        app.loading()
        listingService.search(e.detail.value, results => {
            let r = results['places'].concat(results['events'])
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
        const that = this
        let item = e.currentTarget.dataset.val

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
        const that = this
        app.globalData.isChoosingImage = true

        wx.chooseMedia({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            mediaType: ['image'],
            success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
                app.globalData.isChoosingImage = false

                let check = app.checkImageExtension(res.tempFiles[0].tempFilePath)
                if (check) {
                    let promo = that.data.promo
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
        const that = this
        app.loading()
        promoService.getAddUserQRCode(that.data.promo.id, (res: any) => {
            if (res && res.url) {
                wx.previewImage({
                    current: '',
                    urls: [res.url]
                })
            }
            app.loading(false)
        })
    },
    removeUser(e: WechatMiniprogram.Touch) {
        const that = this
        let id = e.currentTarget.dataset.id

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
                        url: 'promo/removeUser?id=' + that.data.promo.id + '&uid=' + id,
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
        let urlApi = app.globalData.urlApi
        let domane = encodeURIComponent(urlApi + '/promo-explain')
        app.navigate2({
            url: '/pages/page/iframe?url=' + domane,
        })
    },
    goTAndC() {
        let urlApi = app.globalData.urlApi
        let domane = encodeURIComponent(urlApi + '/tickets-terms-promo')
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
        const that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e: WechatMiniprogram.Touch) {
        const that = this
        let uid = e.currentTarget.dataset.val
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
        const that = this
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
                let promo = that.data.promo
                promo.options = roles
                that.setData({
                    promo
                })

                if (typeof options.lid != 'undefined') {
                    let promo = that.data.promo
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