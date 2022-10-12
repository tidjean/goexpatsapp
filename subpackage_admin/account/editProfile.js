const languageService = require('../../services/languageService.js')
var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        version: app.globalData.version,
        apps: [],
        languages:[
            {
                text:'English',
                value:'en'
            },
            {
                text:'中文',
                value:'cn'
            },
            {
                text:'русский ',
                value:'ru'
            }
        ]
    },
    chooseAvatar: function () {
        var that = this
        app.loading()
        app.globalData.isChoosingImage = true

        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success: function (res) {
            var api = wx.getStorageSync('api')
            app.globalData.isChoosingImage = false
                var tempFilePaths = res.tempFilePaths
                wx.uploadFile({
                    url: app.globalData.urlApi + 'user/uploadImage/?code=' + that.data.user.wechatId + '&api=' + api.api,
                    filePath: tempFilePaths[0],
                    name: 'file',
                    formData: {
                        'code': that.data.user.wechatId,
                    },
                    data: {
                        code: that.data.user.wechatId,
                    },
                    complete: function () {
                        user.login(function () {
                            app.refresh()
                        })
                    }
                })
            },
            fail: function (res) {},
            complete: function (res) {
                app.loading(false)
            },
        })
    },
    showEditName: function () {
        if (this.data.edit) {
            app.showModal({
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
    editName: function () {
        app.showModal({
            title: "MODAL_SORRY",
            content: "MODAL_CANNOT_CHANGE_LOGIN",
            confirmText: "MODAL_OK",
            showCancel: false
        })
    },
    formSubmit: function (e) {
        var that = this
        app.loading()

        var that = this

        var data = {
            id: that.data.user.uid,
            password: e.detail.value.password,
            email: e.detail.value.email,
            name: e.detail.value.name,
            code: that.data.user.wechatId
        }

        user.save(data, () => {
            wx.showToast({
                title: 'Saved!',
                icon: 'success',
                duration: 2000
            })
            user.login(function (userData) {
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
        app.apiCall(data)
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
            user.save(data, () => {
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
                app.changeAPI(that.data.city)
            })
        } else {
            that.setData({
                showModalCitiesV: false
            })
        }
    },
    changeLanguage(e){
        var ln = e.detail.value
        languageService.changeLn(ln)
    },
    onLoad: function () {
        var that = this
        user.getUser(function (userData) {
            if (user != null){
                that.setData({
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
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})