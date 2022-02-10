import {
    $wuxCalendar
} from '../../dist/index'
var user = require('../../services/user.js')
var ticketService = require('../../services/ticketService.js')
var listingService = require('../../services/listingService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        ticket: {
            type: '',
            title: '',
            expire: '',
            conditions: '',
            point_toget: '',
            price: null,
            image: '',
            listing: {
                title: 'Preview'
            }
        },
        types: ['voucher', 'discount', 'addpoint', 'sell'],
        typeIndex: [],
        date: '',
        ln: {
            title: "TICKET_INPUT_TITLE",
            expireDate: "TICKET_INPUT_EXPIRE_DATE",
            qtyUser: "TICKET_QTY_USER",
            qtytotal: "TICKET_QTY_TOTAL",
            point: "TICKET_POINT_GET",
            price: "TICKET_PRICE",
            write: "TICKET_WRITE_HERE"
        },
        displayContent: false
    },
    onChangeType(e) {
        var that = this
        var ticket = that.data.ticket
        ticket.type = e.detail.value

        that.setData({
            ticket,
            typeIndex: [e.detail.value]
        })
    },
    openCalendar() {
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
                var ticket = that.data.ticket
                ticket.expire = displayValues[0]
                that.setData({
                    ticket,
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
    onChange(e) {
        var that = this
        var field = e.currentTarget.dataset.field
        var value = e.detail.value
        var pos = e.detail.cursor
        var v = value

        if (field == 'point_toget') {
            if (value > 10) {
                value = 10
                v = 10
            }
        }

        var ticket = that.data.ticket
        ticket[field] = value

        if (field == 'quantity') {
            ticket.left = value
            if (value < 1 && ticket.type == 'voucher') {
                ticket.type = 'discount'
            } else if (value > 0 && ticket.type == 'discount') {
                ticket.type = 'voucher'
            }
        }
        that.setData({
            ticket
        })

        if (field == 'price') {
            // ticket.price = v * 100
        }
        if (field == 'price' || field == 'point_toget') {
            return {
                value: v,
                cursor: pos
            }
        } else if (field == 'quantity' && value <= 0) {
            return {
                value: '',
                cursor: pos
            }
        }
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
                    var ticket = that.data.ticket
                    ticket.image = res.tempFilePaths
                    that.setData({
                        ticket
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
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events']).concat(results['classifieds']).concat(results['articles'])
            that.setData({
                results: r,
                query: e.detail.value
            })
            if (this.data.timesearch == timesearch) {
                that.setData({
                    searching: false
                })
            }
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
            url: "/subpackage/addListing/addListing?type=place"
        })
    },
    createEvent() {
        wx.reLaunch({
            url: "/subpackage/addListing/addListing?type=event"
        })
    },
    formSubmit() {
        var that = this
        var ticket = that.data.ticket
        that.setData({
            calendar: false
        })
        if (ticket.type == '') {
            app.modalError("MODAL_SPECITFY_TYPE")
        } else {
            var fields = []
            if (ticket.title == '') {
                fields.push('title')
            }
            if (ticket.conditions == '') {
                fields.push('conditions')
            }
            if (ticket.image == '') {
                fields.push('image')
            }
            if (ticket.type == 'sell') {
                if (ticket.price == '' || ticket.price < 1) {
                    fields.push('price')
                }
                if (ticket.quantity == '' || ticket.quantity < 1) {
                    fields.push('quantity')
                }
            } else if (ticket.type == 'voucher') {
                if (ticket.quantity == '' || ticket.quantity < 1) {
                    fields.push('quantity')
                }
            } else if (ticket.type == 'addpoint') {
                if (ticket.point_toget == '' || ticket.point_toget < 1) {
                    fields.push('point_toget')
                }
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
            } else if (ticket.quantity != '' && ticket.quantity != -1 && parseInt(ticket.ticket_qttperuser) > parseInt(ticket.quantity)) {
                app.modalError("MODAL_QTY_CONNOT_SUP_TOTAL")
            } else {
                app.loading()

                // if (ticket.price > 0) {
                //     ticket.price = ticket.price / 100
                // }

                if (typeof that.data.listing != 'undefined' && typeof that.data.listing.id != 'undefined') {
                    ticket.related_entry = that.data.listing.id
                }

                ticketService.save(ticket, t => {
                    wx.reLaunch({
                        url: '/subpackage/addListing/marketing?type=ticket&id=' + t.id
                    })
                })
            }
        }
    },
    goTAndC() {
        var urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/tickets-terms',
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
            })
        })

        //get the matrix information
        if (typeof options.id != 'undefined') {
            ticketService.get(options.id, true, ticket => {
                ticket.nb = 1
                ticket.price = ticket.price / 100
                that.setData({
                    ticket,
                    displayContent: false
                })
            })
        }

        //defauld behavor
        var date = new Date()
        var month = (date.getMonth() + 1) + ""
        if (month.length == 1) {
            month = "0" + month
        }

        var day = date.getDate() + ""
        if (day.length == 1) {
            day = "0" + day
        }
        var ticket = that.data.ticket
        ticket.expire = date.getFullYear() + '-' + month + '-' + day
        that.setData({
            ticket
        })
        user.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false)
                that.setData({
                    login: true
                })
            }
        })

        if (typeof options.lid != 'undefined') {
            var ticket = that.data.ticket
            ticket.related_entry = options.lid
            that.setData({
                ticket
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
        return {
            title: "Add a ticket",
            path: app.getPath()
        }
    },
    onShareTimeline() {
        return {
            title: "Add a ticket",
            path: app.getPath()
        }
    }
})