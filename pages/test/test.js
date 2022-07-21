// subpackage_admin/addListing/test.js
Page({

    /**
     * Page initial data
     */
    data: {
        showCalendar:false
    },
    showCalendarFn() {
        this.setData({
            showCalendar: true
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
console.log('loaded')
},

/**
 * Lifecycle function--Called when page is initially rendered
 */
onReady() {
        console.log('ready')

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})