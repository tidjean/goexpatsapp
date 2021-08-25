//app.js
App({
    onLaunch: function () {
        wx.loadFontFace({
          family: 'peterIcones',
          source: 'source',
          desc: {
            style: 'style',
            variant: 'variant',
            weight: 'weight',
          },
          global: true,
          scopes: [],
          success: (result) => {},
          fail: (result) => {},
          complete: (result) => {},
        })
        if (wx.canIUse('getUpdateManager')) {
            const updateManager = wx.getUpdateManager()
            updateManager.onCheckForUpdate(function (res) {
                if (res.hasUpdate) {
                    updateManager.onUpdateReady(function () {
                        wx.showModal({
                            title: 'New version',
                            content: 'Update the app to get the last functionalities',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success: function (res) {
                                if (res.confirm) {
                                    updateManager.applyUpdate()
                                }
                            }
                        })
                    })
                    updateManager.onUpdateFailed(function () {})
                }
            })
        }

        wx.loadFontFace({
            family: 'Varela Round',
            source: 'url("https://tianjin.goexpats.com/components/com_goexpatsapi/ticketfont.ttf")'
        })

        var jConf = require('/appConfigLocal.js')
        this.globalData = {
            ...this.globalData,
            ...jConf.conf
        }

        wx.setNavigationBarTitle({
            title: this.globalData.title + 'GoExpats',
        })

        var d = wx.getStorageSync('fellowPopup') || 0
        wx.clearStorageSync()
        wx.setStorageSync('fellowPopup', d)

        wx.getSystemInfo({
            success: e => {
                this.globalData.StatusBar = e.statusBarHeight
                let capsule = wx.getMenuButtonBoundingClientRect()
                if (capsule) {
                    this.globalData.Custom = capsule
                    this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                } else {
                    this.globalData.CustomBar = e.statusBarHeight + 50
                }
            }
        })
    },
    ln(key, fnExec = function () {}, params = []) {
        var l = require("/services/languageService.js")
        l._t(key, fnExec, params)
    },

    //call api
    callApi(data) {
        var app = getApp()
        var user = require('/services/user.js')
        var jConf = require('/appConfigLocal.js')
        var base = app.globalData.urlApi
        if (typeof app.globalData.urlApi == 'undefined') {
            base = jConf.conf.urlApi
        }

        //reload user if blacklisted
        var successFn = function () {}
        if (typeof data.success == 'function') {
            successFn = data.success
        }
        var success2 = function (data) {
            if (data.data.user == 'reload') {
                app.user = {}
                user.login(app.refresh())
            } else {
                successFn(data)
            }
        }
        data.success = success2

        if (data.url == 'object=content&action=getLanguage&ln=en') {
            data.url = base + 'index.php?option=com_goexpatsapi&' + data.url + '&session=' + app.globalData.session
            wx.request(data)
        } else
            user.getUser(function (userData) {
                data.url = base + 'index.php?option=com_goexpatsapi&' + data.url + '&code=' + userData.wechatId + '&session=' + app.globalData.session
                wx.request(data)
            })
    },

    loading(l = true) {
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        if (l) {
            page.setData({
                showLoading: true
            })
            wx.showNavigationBarLoading()
        } else {
            page.setData({
                showLoading: false
            })
            wx.hideNavigationBarLoading()
        }
    },
    //redirect after post
    redirect: function (red = '') {
        if (red == '') {
            wx.redirectTo({
                url: '/pages/index/index',
            })
        } else {
            wx.reLaunch({
                url: red,
            })
        }
        wx.removeStorageSync('dataPost')
        wx.removeStorageSync('images')
    },
    navigate2(fx) {
        var pages = getCurrentPages()
        if (pages.length == 10) {
            wx.redirectTo(fx)
        } else {
            wx.navigateTo(fx)
        }
    },

    refresh() {
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        var url = "/" + page.route + "?"

        for (let key in page.options) {
            if (page.options.hasOwnProperty(key)) {
                url = url + key + "=" + page.options[key] + "&"
            }
        }
        wx.redirectTo({
            url
        })
    },

    checkImageExtension(file) {
        file = file.split('.')
        var extension = file[file.length - 1]
        var list = ['png', 'jpeg', 'jpg', 'gif', 'svg']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },
    checkVideoExtension(file) {
        file = file.split('.')
        var extension = file[file.length - 1]
        var list = ['mp4', '3gp', 'm3u8']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },

    showModal(params, d = []) {
        this.ln([params.title, params.content, params.cancelText, params.confirmText], strs => {
            params.title = strs[0]
            params.content = strs[1]
            params.cancelText = strs[2]
            params.confirmText = strs[3]
            wx.showModal(params)
        }, d)
    },

    modalError(content, redirect = false) {
        this.loading(false)
        this.showModal({
            title: "COMMON_ERROR",
            content: content,
            showCancel: false,
            confirmText: 'MODAL_OK',
            success: function () {
                if (redirect) {
                    wx.redirectTo({
                        url: '../index/index',
                    })
                }
            },
        })
    },
    getPath() {
        var pages = getCurrentPages()
        if (pages.length > 0) {
            var page = pages[pages.length - 1]
            var path = page.route

            if (Object.keys(page.options).length > 0) {
                path += "&"
                var options = Object.entries(page.options)
                for (var i = 0; i < options.length; i++) {
                    path += options[i][0] + '=' + options[i][1]
                    if (i < options.length - 1) {
                        path += '&'
                    }
                }
            }
            return path
        }
    },
    globalData: {
        session: "",
        askUser: false,
        askLn: false,
        askedLn: false,
        getNotification: false,
    }
})