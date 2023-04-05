// events.js
var app = getApp()

Page({
    data: {
        eventsFirst: [],
        eventsSecond: [],
        gal: {},
        api: ''
    },
    goto: function (event) {
        app.navigate2({
            url: '/pages/events/event?id=' + event.currentTarget.dataset.id
        })
    },
    setEvents: function (events) {
        var first = [];
        var second = [];
        var end = 3;
        if (events.length < 3) {
            end = events.length;
        }
        for (var i = 0; i < end; i++) {
            first.push(events[i])
        }
        for (var j = 3; j < events.length; j++) {
            second.push(events[j])
        }
        this.setData({
            eventsFirst: first,
            eventsSecond: second
        })
    },
    addEvent: function () {
        wx.reLaunch({
            url: '/subpackage_admin/addListing/addListing?type=event'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function () {
        var that = this

        app.onLoad(1)

        app.loading()

        app.callApi({
            url: 'event/getAll/',
            success: function (res) {
                that.setEvents(res.data.obj)
                app.loading(false)
            }
        })

        var api = wx.getStorageSync('api')
        that.setData({
            api: api.name
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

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
    shareFn() {
        var that = this
        var path = app.getPath()
        var api = wx.getStorageSync('api')
        var title = 'Events in ' + api.name
        var imageUrl = '';

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: null
        })

        console.log(path, title, imageUrl)

        return {
            title,
            path,
            imageUrl
        }
    },

    onShareAppMessage: function () {
        return this.shareFn()
    },
    onShareTimeline: function () {
        return this.shareFn()
    }
})