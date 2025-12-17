// Converted from JS to TS
// TODO: Add proper TypeScript types
export {}
const userService = require('../../services/userService')
const listingService = require('../../services/listingService.js')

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
        showButton: true,
        type: 'classified' // Default type
    },
    inputChange(e) {
        let s = wx.getStorageSync('dataPost')
        if (!s || typeof s !== 'object') s = {}

        s[e.currentTarget.dataset.name] = e.detail && e.detail.value !== undefined ? e.detail.value : ''
        wx.setStorageSync('dataPost', s)

        // Keep local data in sync for UI
        this.setData({ s })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        const that = this

        getApp<IAppOption>().onLoad()

        // Get the type from options, default to 'classified'
        const type = options.type || 'classified'
        that.setData({
            type: type
        })

        let s = wx.getStorageSync('dataPost')
        getApp<IAppOption>().loading()
        if (typeof s.contactInfoDl == 'undefined' && typeof s.id == 'undefined') {
            userService.getCOntactClassfied(ret => {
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
        const that = this
        that.setData({
            showButton: false
        })

        // Merge any values from the form submission (captures non-blurred inputs)
        let s = wx.getStorageSync('dataPost')
        if (!s || typeof s !== 'object') s = {}
        if (e && e.detail && e.detail.value) {
            // Merge form values. Note: form `name` attributes may differ from storage keys
            // (e.g. input name="web" -> storage key should be `jr_web`). Normalize common fields.
            const formValues = Object.assign({}, e.detail.value);
            if (typeof formValues.web !== 'undefined') {
                formValues.jr_web = formValues.web;
                delete formValues.web;
            }
            if (typeof formValues.name !== 'undefined') {
                formValues.jr_name = formValues.name;
                delete formValues.name;
            }
            if (typeof formValues.tel !== 'undefined') {
                formValues.jr_telephoneinf = formValues.tel;
                delete formValues.tel;
            }
            if (typeof formValues.email !== 'undefined') {
                formValues.jr_emailci = formValues.email;
                delete formValues.email;
            }
            if (typeof formValues.wechat !== 'undefined') {
                formValues.jr_wechatci = formValues.wechat;
                delete formValues.wechat;
            }

            s = Object.assign({}, s, formValues)
            // Ensure backend 'name' field is present (backend expects 'name' -> jr_name)
            if (!s.name && s.jr_name) {
                s.name = s.jr_name;
            }
        }

        // Assurer que le type est défini dans les données avant sauvegarde
        s.type = that.data.type
        wx.setStorageSync('dataPost', s)
        that.setData({ s })

        // Always use listingService.save(); listingService returns the created/updated object
        listingService.save(s, (r: any) => {
            const id = r.id
            wx.reLaunch({
                url: '/subpackage_admin/addListing/marketing?type=' + that.data.type + '&id=' + id
            })
        })
        that.setData({
            showButton: true
        })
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