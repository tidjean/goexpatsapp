// Converted from JS to TS
// TODO: Add proper TypeScript types
const listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        s: {},
        ln: {

            pyName: "ADDLISTING_PY_NAME",
            cnName: "ADDLISTING_CN_NAME",
            phone: "ADDLISTING_PHONE",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
            email: "ADDLISTING_EMAIL",
            workingHours: "ADDLISTING_WORKING_HOURS"
        },
        showButton: true
    },

    inputChange(e) {
        let s = wx.getStorageSync('dataPost')
        if (!s || typeof s !== 'object') s = {}
        s[e.currentTarget.dataset.name] = e.detail && e.detail.value !== undefined ? e.detail.value : ''
        wx.setStorageSync('dataPost', s)

        // Keep UI in sync
        this.setData({ s })
    },
    validPlace3(e) {
        const that = this
        this.setData({
            showButton: false
        })

        let tmplIds = [
            getApp<IAppOption>().globalData.subscription['accept'],
            getApp<IAppOption>().globalData.subscription['reject'],
            getApp<IAppOption>().globalData.subscription['message']
        ]

        wx.requestSubscribeMessage({
            tmplIds,
            complete() {

                // Merge any submitted form values (captures latest inputs)
                let data = wx.getStorageSync('dataPost')
                if (!data || typeof data !== 'object') data = {}
                if (e && e.detail && e.detail.value) {
                    data = Object.assign({}, data, e.detail.value)
                }
                data.type = 'place'

                // Save listing and navigate using the id returned by the API
                listingService.save(data, (r: any) => {
                    const id = r.id
                    wx.reLaunch({
                        url: '/subpackage_admin/addListing/marketing?type=place&id=' + id
                    })
                })
            }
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
    onLoad() {
        const that = this

        getApp<IAppOption>().onLoad()

        let s = wx.getStorageSync('dataPost')
        that.setData({
            s
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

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