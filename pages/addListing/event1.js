import {
    $wuxCalendar
} from '../../dist/index';

Page({

    /**
     * Page initial data
     */
    data: {

    },
    validTime: function (e) {
        var that = this;

        var items = that.data.items;
        items.valueTime = e.detail.value;
        items.time = e.detail.label.replace(',', '');
        var s = wx.getStorageSync('dataPost')
        s.time = items.time
        wx.setStorageSync('dataPost', s)

        that.setData({
            items: items,
        })
    },
    openCalendar: function () {
        var that = this;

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
        wx.navigateTo({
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
                dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday', 'Sunday'],
                dayNamesShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            },
            valueTime: '',
            times: [
                ['1am', '2am', '3am', '4am', '5am', '6am', '7am', '8am', '9am', '10am', '11am', '12am', '1pm', '2pm', '3pm', '4pm', '5pm', '6pm', '7pm', '8pm', '9pm', '10pm', '11pm', '12pm'],
                ['00', '15', '30', '45'],
            ],
            toolbar: {
                title: "Time",
                cancelText: "Cancel",
                confirmText: "Valid"
            },
            skip: true
        };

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
                that.openCalendar();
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