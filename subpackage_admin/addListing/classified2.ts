// Converted from JS to TS
// TODO: Add proper TypeScript types

var user = require('../../services/userService')
var classifiedService = require('../../services/classifiedService.js')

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
            web: "ADDLISTING_WEB"
        },
        showButton: true
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad() {
        var that = this

        getApp<IAppOption>().onLoad()

        var s = wx.getStorageSync('dataPost')
        getApp<IAppOption>().loading()
        if (typeof s.contactInfoDl == 'undefined' && typeof s.id == 'undefined') {
            user.getCOntactClassfied(ret => {
                s = Object.assign(s, ret)
                s.contactInfoDl = true
                that.setData({
                    s
                })
                wx.setStorageSync('dataPost', s)
            })
        } else {
            getApp<IAppOption>().loading(false)
            that.setData({
                s
            })
        }
    },

    submit(e) {
        getApp<IAppOption>().loading()
        var that = this
        that.setData({
            showButton: false
        })
        if (typeof that.data.s.id != 'undefined' && that.data.s.id > 0) {
            classifiedService.edit(() => {
                wx.reLaunch({
                    url: '/subpackage_admin/addListing/marketing?type=classified&id=' + that.data.s.id
                })
            })
        } else {
            classifiedService.add(r => {
                wx.reLaunch({
                    url: '/subpackage_admin/addListing/marketing?type=classified&id=' + r.id
                })
            })
        }
    },
    back() {
        wx.navigateBack({
            delta: 1,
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