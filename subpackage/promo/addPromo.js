import {
    $wuxCalendar
} from '../../dist/index'
var userService = require('../../services/user.js')
var promoService = require('../../services/promoService.js')
var listingService = require('../../services/listingService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        ln: {},
        promo: {
            special: 'none'
        },
    },
    formSubmit() {
        var that = this
        var promo = that.data.promo

        var fields = []
        if (typeof promo.title == 'undefined' || promo.title == '') {
            fields.push('title')
        }
        if (typeof promo.expire == 'undefined') {
            fields.push('expire')
        }

        if (promo.special == 'none') {
            if (typeof promo.expire == 'undefined' || promo.conditions == '') {
                fields.push('conditions')
            }
        } else if (promo.special == 'price') {
            if (typeof promo.expire == 'undefined' || promo.conditions == '') {
                fields.push('conditions')
            }
            var test = false
            promo.options.forEach(element => {
                if (element.price > 0) {
                    test = true
                }
            });
            if (!test) {
                fields.push('price')
            }
        } else if (promo.special == 'offert') {
            promo.options.forEach(element => {
                if (element.conditions != '') {
                    test = true
                }
            });
            if (!test) {
                fields.push('conditions')
            }
        }

        if (typeof promo.image == 'undefined') {
            fields.push('Media')
        }

        if (fields.length > 0) {
            app.ln(['MODAL_ERROR', "MODAL_INPUTS_FIELDS"], strs => {
                app.showModal({
                    title: strs[0],
                    content: strs[1],
                    confirmText: "MODAL_OK",
                    showCancel: false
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

            promoService.save(promo, () => {
                console.log('asdfafasd798456')
                wx.reLaunch({
                    url: '/subpackage/promo/promos'
                })
            })
        }
    },
    onChange(e) {
        var that = this
        var field = e.currentTarget.dataset.field
        var value = e.detail.value
        var promo = that.data.promo
        promo[field] = value
        that.setData({
            promo
        })
    },
    onChangeOption(e) {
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
    uniq(e) {
        var promo = this.data.promo
        promo.uniq = e.detail.value
        this.setData({
            promo
        })
    },
    openCalendar(e) {
        var that = this
        var date = new Date()

        var now = new Date()
        var minDate = now.setDate(now.getDate() - 1)

        var items = {
            monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
            monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
            dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            value: date,
            minDate: minDate,
            onChange: (values, displayValues) => {
                var promo = that.data.promo
                promo.expire = displayValues[0]
                that.setData({
                    promo,
                    calendar: false
                })
            },
            onClose() {
                that.setData({
                    calendar: false
                })
            }
        }
        that.setData({
            calendar: true
        })
        $wuxCalendar().open(items)
    },
    changeSpecial(e) {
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
    search(e) {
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
    selectListing(e) {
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

        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false

                var check = app.checkImageExtension(res.tempFilePaths[0])
                if (check) {
                    var promo = that.data.promo
                    promo.image = res.tempFilePaths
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
            success: function (res) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.url]
                })
                app.loading(false)
            }
        })
    },
    removeUser(e) {
        var that = this
        var id = e.currentTarget.dataset.id

        app.showModal({
            title: 'TICKET_REMOVE',
            content: 'TICKET_ARE_YOU_SURE',
            showCancel: true,
            cancelText: 'TICKET_NO',
            confirmText: 'TICKET_YES',
            success: function (res) {
                if (res.confirm) {
                    app.loading()
                    app.callApi({
                        url: 'promo/removeUser/?id=' + that.data.promo.id + '&uid=' + id,
                        success: function () {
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
    searchUser(e) {
        var that = this
        userService.search(e.detail.value, results => {
            that.setData({
                resultsUser: results
            })
        })
    },
    selectUser(e) {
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
        })
    },
    onLoad: function (options) {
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
                promoService.get(options.id, promo => {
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
                    promo.related_entry = options.lid
                    promo.matrices = []
                    that.setData({
                        promo
                    })
                    listingService.get(options.lid, obj => {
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
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})