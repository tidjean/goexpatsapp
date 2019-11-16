var app = getApp();
Page({

    /**
     * Page initial data
     */
    data: {

    },

    //checkbox of the place type
    checkboxChange: function(e) {
        var that = this;
        
        for (var i = 0; i < that.data.itemsPlace1.length; i++) {
            if (e.detail.value.includes(that.data.itemsPlace1[i].value)) {
                that.data.itemsPlace1[i].checked = true;
            } else {
                that.data.itemsPlace1[i].checked = false;
            }
        }
        that.setData({
            itemsPlace1: that.data.itemsPlace1
        })

        var s = wx.getStorageSync('dataPost');
        s.categoryType = e.detail.value;
        wx.setStorageSync('dataPost', s);

        if (s.categoryType.length > 0) {
            that.setData({
                skip: false
            })
        } else {
            that.setData({
                skip: true
            });
        }
    },
    validPlace1() {
        wx.navigateTo({
            url: 'place2',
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
        var that = this;

        var s = wx.getStorageSync('dataPost');
        that.setData({
            checkboxValues: s.categoryType,
            skip:true
        })
        app.loading();
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=place&action=getMainTagsAPI',
            success: function(res) {
                for (var i = 0; i < res.data.obj.length; i++ ) {
                    if (s.categoryType != null && s.categoryType.includes(res.data.obj[i].value)){
                        res.data.obj[i].checked=true;
                        that.setData({
                            skip:false
                        })
                    }
                }
                that.setData({
                    itemsPlace1: res.data.obj
                })
            },
            complete: function(res) {
                app.loading(false);
            },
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