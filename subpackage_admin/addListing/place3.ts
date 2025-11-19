// Converted from JS to TS
// TODO: Add proper TypeScript types

var listingService = require('../../services/listingService.js')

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
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validPlace3() {
        var that = this
        this.setData({
            showButton: false
        })

        var tmplIds = [
            getApp<IAppOption>().globalData.subscription['accept'],
            getApp<IAppOption>().globalData.subscription['reject'],
            getApp<IAppOption>().globalData.subscription['message']
        ]

        wx.requestSubscribeMessage({
            tmplIds,
            complete() {

                // Use unified listingService.save() instead of deprecated placeService.add/edit
                const data = wx.getStorageSync('dataPost') || {}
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
        var that = this

        getApp<IAppOption>().onLoad()

        var s = wx.getStorageSync('dataPost')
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