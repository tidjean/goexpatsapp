//app.js
App({
    onLaunch: function () {
        if (wx.canIUse('getUpdateManager')) {
            const updateManager = wx.getUpdateManager()
            updateManager.onCheckForUpdate(function (res) {
                if (res.hasUpdate) {
                    updateManager.onUpdateReady(function () {
                        wx.showModal({
                            title: 'New version',
                            content: 'Update the app to get the last functionalities',
                            showCancel: false,
                            confirmText: 'Ok',
                            success: function (res) {
                                if (res.confirm) {
                                    updateManager.applyUpdate()
                                }
                            }
                        })
                    })
                    updateManager.onUpdateFailed(function () { })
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

        var demo = wx.getStorageSync('Demo') || {}
        wx.clearStorageSync()
        wx.setStorageSync('Demo', demo)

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
    demo(urls, key, fnExec = function () { }) {
        var demo = wx.getStorageSync('Demo') || {}
        if (typeof demo[key] == 'undefined' || demo[key] != true) {
            wx.previewImage({
                urls,
                complete: (res) => {
                    fnExec()
                },
            })
            demo[key] = true
            wx.setStorageSync('Demo', demo)
            fnExec()
        } else {
            fnExec()
        }
    },
    getLn(key, fnExec = function () { }) {
        var that = this
        if (!this.globalData.askLn && !this.globalData.askedLn) {
            this.globalData.askLn = true
            this.callApi({
                url: 'object=content&action=getLanguage&ln=en',
                success: function (res) {
                    wx.setStorageSync('ln', res.data.obj)
                    that.globalData.askLn = false
                    that.globalData.askedLn = true
                    // that.refresh()
                    that.ln(key, fnExec)
                },
            })
        } else {
            that.ln(key, fnExec)
        }
    },
    ln(key, fnExec = function () { }) {
        var ln18 = wx.getStorageSync('ln') || null
        var that = this
        if (ln18 == null) {
            setTimeout(() => {
                //get the language
                that.getLn(key, fnExec)
            }, 300);
        } else {
            fnExec(ln18[key])
        }
    },
    getUserInfo: function (cb) {
        var that = this
        if (this.globalData.userInfo) {
            typeof cb == "function" && cb(this.globalData.userInfo)
        } else {
            //调用登录接口
            wx.getUserInfo({
                withCredentials: false,
                success: function (res) {
                    that.globalData.userInfo = res.userInfo
                    typeof cb == "function" && cb(that.globalData.userInfo)
                }
            })
        }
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

    modalError(content) {
        app.loading(false)
        wx.showModal({
            title: 'Error',
            content: content,
            showCancel: false,
            confirmText: 'Ok',
            success: function (res) {
                wx.redirectTo({
                    url: '../index/index',
                })
            },
        })
    },

    globalData: {
        session: "",
        askUser: false,
        askLn: false,
        askedLn: false,
        getNotification: false,
    }
})