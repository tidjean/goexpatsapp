// pages/addListing/place3.js
Page({

    /**
     * Page initial data
     */
    data: {
        list: ['en_name'],
        items: {}
    },

    inputChange(e) {
        console.log('ppp', e)
        var that = this
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        for (var i = 0; i < that.data.list.length; i++) {
            if (typeof s[that.data.list[i]] != 'undefined') {
                that.data.items[that.data.list[i]] = s[that.data.list[i]];
            }
        }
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