import {
    $wuxCalendar
} from '../../dist/index'
import {
    $wuxForm
} from '../../dist/index'
var user = require('../../services/user.js');

Page({

    /**
     * Page initial data
     */
    data: {
        ticket: {
            type: '',
            title: '',
            expire: '',
            conditions: '',
            point_toget: '',
            price: 0,
            image: '',
            ticket_qttperuser: -1,
        },
        types: ['voucher', 'discount', 'addpoint', 'sell'],
        typeIndex: [],
        title: 'asdf',
        date: ''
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
        var date = new Date();
        var items = {

            monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
            monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday', 'Sunday'],
            dayNamesShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            value: date,
            minDate: new Date().getTime(),
            onChange: (values, displayValues) => {
                var ticket = that.data.ticket
                ticket.expire = displayValues
                this.setData({
                    ticket,
                    calendar: false
                })
            },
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

        console.log('fff:', value)
        if (field == 'price') {
            value = parseInt(value.replace('.', ''), 10) + ""
            console.log('11111', value, value.length, value)
            if (value.length == 1) {
                value = '0.0' + value
                pos = 4
            } else if (value.length == 2) {
                value = '0.' + value
                pos = 4
            } else {
                console.log('222222', value.substr(0, value.length - 2), value.substr(value.length - 2, value.length))
                value = value.substr(0, value.length - 2) + '.' + value.substr(value.length - 2, value.length)
                pos = e.detail.cursor + 1
            }
        }
        console.log('value 33333333', value)
        var ticket = that.data.ticket
        ticket[field] = value
        that.setData({
            ticket
        })
        if (field == 'price') {
            return {
                value: value,
                cursor: pos
            }
        }
    },
    addPicture() {
        var that = this;
        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                var ticket = that.data.ticket
                ticket.image = res.tempFilePaths
                that.setData({
                    ticket
                })
            }
        })
    },
    formSubmit() {
        var that = this
        var ticket = that.data.ticket
        if (ticket.type == '') {
            wx.showModal({
                title: 'Error',
                content: 'You need to specify the type.',
                showCancel: false,
                confirmText: 'Ok',
            })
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
                wx.showModal({
                    title: 'Error',
                    content: 'Please input this field(s) : ' + fields.join(', '),
                    confirmText: 'Ok',
                    showCancel: false
                })
            } else {
                wx.setStorageSync('ticket', ticket)
                wx.navigateTo({
                    url: 'addTicket2',
                })
            }
        }
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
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
        user.getUser(function(user) {
            if (user.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                that.setData({
                    login: true
                })
            }
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})