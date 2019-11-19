var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },

    //actionner of the search
    searchListing: function(event) {
        var that = this;
        that.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    //select a place for an event
    selectPlaceForEvent: function(e) {
        var that = this;
        var s = wx.getStorageSync('dataPost')
        s.place_id = e.currentTarget.dataset.id
        wx.setStorageSync('dataPost', s)
        wx.navigateTo({
            url: 'event3',
        })
    },

    //search function for the review
    searchF: function() {
        var that = this;

        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=search&q=' + that.data.query,

            success: function(res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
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
    validEvent2(){
        wx.navigateTo({
            url: 'event3',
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
    onLoad: function(options) {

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