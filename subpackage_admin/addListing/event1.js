var app = getApp()
var eventService = require('../../services/eventService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            contact: "ADDLISTING_CONTACT",
            phone: "ADDLISTING_PHONE",
            email: "ADDLISTING_EMAIL",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
        },
        showButton: true
    },

    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validEvent3: function () {
        this.setData({
            showButton: false
        })
        var tmplIds = [app.globalData.subscription['accept'],
            app.globalData.subscription['reject'],
            app.globalData.subscription['message']
        ]

        wx.requestSubscribeMessage({
            tmplIds,
            complete: function () {
                var s = wx.getStorageSync('dataPost')
                const addPlace = wx.getStorageSync('addPlace')
                if (typeof s.id != 'undefined' && s.id > 0) {
                    eventService.edit(() => {
                        if (addPlace) {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/addListing?type=place&event_id=' + s.id
                            })
                        } else {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/marketing?type=event&id=' + s.id
                            })
                        }
                    })
                } else {
                    eventService.add((r) => {
                        if (addPlace) {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/addListing?type=place&event_id=' + r.obj.id
                            })
                        } else {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/marketing?type=event&id=' + r.obj.id
                            })
                        }
                    })
                }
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
    onLoad: function () {
        var that = this

        app.onLoad()

        var s = wx.getStorageSync('dataPost')
        this.setData({
            s
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {},

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {},

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {},

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {},

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {},

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {},

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {}
})