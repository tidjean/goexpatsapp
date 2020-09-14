import {
    $wuxCalendar
} from '../../dist/index';
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {

    },
    validTime: function (e) {
        var that = this

        var items = that.data.items;
        items.valueTime = e.detail.value;
        items.time = e.detail.label.replace(',', ':')
        var s = wx.getStorageSync('dataPost')
        s.time = items.time
        wx.setStorageSync('dataPost', s)

        that.setData({
            items: items,
        })
    },
    openCalendar: function () {
        var that = this

        $wuxCalendar().open({
            monthNames: that.data.items.options.monthNames,
            monthNamesShort: that.data.items.options.monthNamesShort,
            dayNames: that.data.items.options.dayNames,
            dayNamesShort: that.data.items.options.dayNamesShort,
            value: that.data.items.valueCal,
            onChange: (values, displayValues) => {
                var s = wx.getStorageSync('dataPost')
                s.date = displayValues[0];
                wx.setStorageSync('dataPost', s)
                that.data.items.date = displayValues[0]
                that.setData({
                    items: that.data.items,
                    skip: false
                })
            },
        })
    },
    validEvent1() {
        app.navigate2({
            url: 'event2',
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        var items = {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: [ 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
            valueTime: '',
            times: [
                ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23',],
                ['00', '15', '30', '45'],
            ],
            toolbar: {
                title: "Time",
                cancelText: "Cancel",
                confirmText: "Valid"
            },
            skip: true
        }

        that.setData({
            items: items
        })

        var s = wx.getStorageSync('dataPost')

        if (typeof s.time != 'undefined') {
            that.data.items.time = s.time
            that.setData({
                items: that.data.items,
            })
        }

        if (typeof s.date != 'undefined') {
            that.data.items.date = s.date
            that.setData({
                items: that.data.items,
                skip: false
            })
        } else {
            that.setData({
                skip: true
            })
            setTimeout(() => {
                that.openCalendar()
            }, 500)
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

    }
})