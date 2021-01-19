var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {},
    chooseAvatar: function () {
        var that = this
        app.loading()

        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success: function (res) {
                var tempFilePaths = res.tempFilePaths
                wx.uploadFile({
                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=user&action=uploadImage&code=' + that.data.user.wechatId,
                    filePath: tempFilePaths[0],
                    name: 'file',
                    formData: {
                        'code': that.data.user.wechatId,
                    },
                    data: {
                        code: that.data.user.wechatId,
                    },
                    complete: function (res) {
                        user.login(function () {
                            wx.redirectTo({
                                url: '/pages/account/editProfile',
                            })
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
            wx.showModal({
                title: 'Change name',
                content: 'Choose your login wisely, it can’t be changed.',
                confirmText: 'Ok',
                showCancel: false
            })
            this.setData({
                edit: false
            })
        }
    },
    editName: function () {
        wx.showModal({
            title: "Sorry",
            content: "You cannot change login from the app, please contact the support if needed.",
            confirmText: "Ok",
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
            username: e.detail.value.username,
            code: that.data.user.wechatId,
            img: that.data.img
        }

        app.callApi({
            url: 'object=user&action=save',
            method: 'POST',
            data: data,
            success: function (res) {
                app.loading(false)

                if (res.data.success == true) {
                    wx.showToast({
                        title: 'Saved!',
                        icon: 'success',
                        duration: 2000
                    })
                    user.login(function () {
                        wx.redirectTo({
                            url: '/pages/account/account'
                        })
                    })
                } else {
                    wx.showModal({
                        title: "Error",
                        content: res.data.message,
                        confirmText: "Ok",
                        showCancel: false
                    })
                }
            },
            fail: function () {
                app.loading(false)
            }
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this
        var version = Math.floor((Math.random() * 10000) + 1)
        user.getUser(function (userData) {
            that.setData({
                user: userData,
                version
            })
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