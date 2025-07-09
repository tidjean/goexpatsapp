// Converted from JS to TS
// TODO: Add proper TypeScript types

const languageService = require('../../services/languageService.js')
var userService = require('../../services/userService')

Page({

    /**
     * Page initial data
     */
    data: {
        version: getApp<IAppOption>().globalData.version,
        apps: [],
        languages: [{
            text: 'English',
            value: 'en'
        },
        {
            text: '中文',
            value: 'cn'
        },
        {
            text: 'русский ',
            value: 'ru'
        }
        ]
    },
    onChooseAvatar() {
        userService.saveAvatar(this.data.user.wechatId)
    },
    showEditName() {
        if (this.data.edit) {
            getApp<IAppOption>().showModal({
                title: 'MODAL_CHANGE_NAME',
                content: 'MODAL_CHOOSE_CANNOT_CHANGE',
                confirmText: "MODAL_OK",
                showCancel: false
            })
            this.setData({
                edit: false
            })
        }
    },
    editName() {
        getApp<IAppOption>().showModal({
            title: "MODAL_SORRY",
            content: "MODAL_CANNOT_CHANGE_LOGIN",
            confirmText: "MODAL_OK",
            showCancel: false
        })
    },
    formSubmit(e) {
        var that = this
        getApp<IAppOption>().loading()

        var that = this

        var data = {
            id: that.data.user.uid,
            password: e.detail.value.password,
            email: e.detail.value.email,
            name: e.detail.value.name,
            code: that.data.user.wechatId
        }

        userService.save(data, () => {
            wx.showToast({
                title: 'Saved!',
                icon: 'success',
                duration: 2000
            })
            userService.login(function (userData) {
                that.setData({
                    user: userData
                })
            })
        })
    },
    showModalCities() {
        var that = this
        var data = {
            object: 'content',
            action: 'getCities',
            fnExec: res => {
                that.setData({
                    forceApp: true,
                    apps: res,
                    loading: false,
                    showModalCitiesV: true
                })
            }
        }
        getApp<IAppOption>().apiCall(data)
    },
    onClose() {
        this.setData({
            showModalCitiesV: false
        })
    },
    ChangeCity(e) {
        this.setData({
            city: e.detail.value
        })
    },
    submitCity() {
        var that = this

        if (that.data.city != that.data.user.city) {
            var data = {
                id: that.data.user.uid,
                city: that.data.city
            }
            that.data.user.cityDisplay = that.data.city.charAt(0).toUpperCase() + that.data.city.slice(1)
            userService.save(data, () => {
                that.setData({
                    user: that.data.user,
                    showModalCitiesV: false
                })
                wx.showToast({
                    title: 'City changed',
                    duration: 2000,
                    mask: false,
                })
                wx.removeStorageSync('user')
                getApp<IAppOption>().changeAPI(that.data.city)
            })
        } else {
            that.setData({
                showModalCitiesV: false
            })
        }
    },
    changeLanguage(e) {
        var ln = e.detail.value
        languageService.changeLn(ln)
    },
    switchAdmin(e) {
        this.data.user.isAdmin = e.detail.value
        wx.setStorageSync('user', this.data.user)
        wx.setStorageSync('isAdmin', true)
    },
    deleteProfile() {
        var that = this
        getApp<IAppOption>().showModal({
            title: 'MODAL_DELETE_PROFILE',
            content: 'MODAL_DELETE_PROFILE_CONFIRM',
            confirmText: "MODAL_DELETE",
            cancelText: "MODAL_CANCEL",
            showCancel: true,
            success: res => {
                if (res.confirm) {
                    userService.deleteProfile(that.data.user.uid)
                }
            }
        })
    },
    onLoad() {
        var that = this
        userService.getUser(function (userData) {
            const isAdmin = wx.getStorageSync('isAdmin') || false
            if (userData != null) {
                that.setData({
                    isAdmin,
                    user: userData,
                    city: userData.city,
                    language: wx.getStorageSync('language')
                })
            }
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