// pages/search/search.js
var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {
        query: '',
        results: {},
        activeClass: ''

    },
    searchF: function() {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        // user.tracking(user.getUser(), '/search?q=' + that.data.query);
        wx.showNavigationBarLoading();
        app.callApi({
            url: 'object=content&action=search&q=' + that.data.query,

            success: function(res) {
                that.setData({
                    results: res.data.obj
                })
            },
            complete: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })

    },
    searchE: function(event) {
        this.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    //arcodeon function to collapse/uncollapse
    arc: function(event) {
        var that = this;
        if (that.data.activeClass == event.currentTarget.dataset.arc) {
            that.setData({
                activeClass: '',
            })
        } else {
            that.setData({
                activeClass: event.currentTarget.dataset.arc,
            })
        }
    },
    clear() {
        var that = this;
        that.setData({
            query: ''
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        this.setData({
            query: options.q
        });
        this.searchF();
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
        var that = this;
        return {
            title: "Search : " + that.data.query,
            path: '/pages/search/search?q=' + that.data.query,
            success: function(res) {},
            fail: function(res) {}
        }
    },
    onShareTimeline: function() {
        var that = this;
        return {
            title: "Search : " + that.data.query,
            path: '/pages/search/search?q=' + that.data.query,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})