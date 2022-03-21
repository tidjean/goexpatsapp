//app.js
App({
    onLaunch: function (l) {
        //load the cloud
        wx.cloud.init({
            env: 'cloud1-5g21jdhja55d9a7c'
        })

        if (wx.canIUse('getUpdateManager')) {
            const updateManager = wx.getUpdateManager()
            if (typeof updateManager != 'undefined') {
                updateManager.onCheckForUpdate(function (res) {
                    if (res.hasUpdate) {
                        updateManager.onUpdateReady(function () {
                            wx.showModal({
                                title: 'New version',
                                content: 'Update the app to get the last functionalities',
                                showCancel: false,
                                confirmText: "OK",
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
        }

        setTimeout(() => {
            wx.getSystemInfo({
                success: e => {
                    this.globalData.StatusBar = e.statusBarHeight
                    let capsule = wx.getMenuButtonBoundingClientRect()
                    if (capsule) {
                        this.globalData.Custom = capsule
                        this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                        console.log('NO BAR 2')
                    } else {
                        console.log('NO BAR 1')
                        this.globalData.CustomBar = e.statusBarHeight + 50
                    }
                }
            })
        }, 100);

        wx.loadFontFace({
            family: 'Varela Round',
            source: 'url("https://tianjin.goexpats.com/components/com_goexpatsapi/ticketfont.ttf")'
        })

        //load the configuration variable
        var jConf = require('/appConfigLocal.js')
        this.globalData = Object.assign(this.globalData, jConf.conf)

        //set the navigation default title
        wx.setNavigationBarTitle({
            title: 'GoExpats',
        })

        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        //clear the cache
        var keysKeep = ['api', 'ln', 'ln_hash', 'user', 'askAgain', 'language']
        var valuesKeep = {}
        keysKeep.forEach(element => {
            var replacement = (element == 'language') ? 'en' : null
            valuesKeep[element] = wx.getStorageSync(element) || replacement
        })
        wx.clearStorageSync()
        keysKeep.forEach(element => {
            wx.setStorageSync(element, valuesKeep[element])
        })

        if (valuesKeep['api'] || null) {
            this.globalData.currentIndexApi = valuesKeep['api'].index
        }

        //check if share to force to link to the API
        this.testApi(l)


        wx.request({
            url: this.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=content&action=getLanguageHash&ln=en',
            success: function (res) {
                if (res.data.obj.hash != wx.getStorageSync('ln_hash')) {
                    wx.setStorageSync('ln_hash', res.data.obj.hash)
                    wx.setStorageSync('ln', null)
                }
            },
        })

        var u = wx.getStorageSync('user') || null
        l.user = (typeof u != 'undefined' && u != null) ? u.uid : 0
        wx.request({
            url: this.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=content&action=logEnter',
            method: 'POST',
            data: l
        })
    },
    onShow(l) {
        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        this.testApi(l)
    },
    testApi(l) {

        var user = wx.getStorageSync('user') || null

        if (user != null && typeof user.city != undefined && l.path == 'pages/index/index') {
            var api2 = {
                api: user.city,
                index: 0
            }
            this.globalData.appGoexpats.forEach((element, index) => {
                if (element.api == user.city) {
                    this.globalData.currentIndexApi = index
                    api2.index = index
                }
            })
            wx.setStorageSync('api', api2)
        }

        setTimeout(() => {
            wx.getSystemInfo({
                success: e => {
                    this.globalData.StatusBar = e.statusBarHeight
                    let capsule = wx.getMenuButtonBoundingClientRect()
                    if (capsule) {
                        this.globalData.Custom = capsule
                        this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                        console.log('NO BAR 2')
                    } else {
                        console.log('NO BAR 1')
                        this.globalData.CustomBar = e.statusBarHeight + 50
                    }
                }
            })
        }, 100);
    },

    onPageNotFound(res) {
        var url = ''
        switch (res.path) {
            case 'subpackage/reviews/review_post':
                url = '/subpackage/addListing/addListing?review&id=' + res.query.id
                break;
            case 'pages/howto/howto':
                url = '/pages/arts/arts?type=1'
                break;
            case 'pages/howto/lifestyle':
                url = '/pages/arts/arts?type=3'
                break;
            case 'pages/howto/community':
                url = '/pages/arts/arts?type=2'
                break;
            case 'pages/howto/business':
                url = '/pages/arts/arts?type=0'
                break;
            default:
                url = '/pages/index/index'
                break;
        }
        wx.reLaunch({
            url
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

        // if (typeof app.globalData.currentIndexApi == 'undefined') {
        //     app.globalData.currentIndexApi].api = 'none'
        // }

        //reload user if blacklisted
        var successFn = function () {}
        if (typeof data.success == 'function') {
            successFn = data.success
        }
        var success2 = function (data) {
            if (data.data.user == 'reload') {
                wx.setStorageSync('user', null)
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

                var api = 'none'
                if (typeof app.globalData.currentIndexApi != 'undefined' && typeof app.globalData.appGoexpats[app.globalData.currentIndexApi] != 'undefined' && typeof app.globalData.appGoexpats[app.globalData.currentIndexApi].api != 'undefined') {
                    api = app.globalData.appGoexpats[app.globalData.currentIndexApi].api
                }
                data.url = base + 'index.php?option=com_goexpatsapi&' + data.url + '&code=' + userData.wechatId + '&session=' + app.globalData.session + '&api=' + api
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
        wx.removeStorageSync('medias')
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
        var url = "/" + page.route

        if (page.options.length > 0) {
            ulr += "?"
            for (let key in page.options) {
                if (page.options.hasOwnProperty(key)) {
                    if (key != 'api') {
                        url = url + key + "=" + page.options[key] + "&"
                    }
                }
            }
        }
        wx.redirectTo({
            url: url
        })
        this.loading(false)
        wx.redirectTo({
            url,
            fail: (res) => {
                wx.reLaunch({
                    url
                })
            },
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
        if (content != 'no api') {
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
        } else if (redirect) {
            wx.redirectTo({
                url: '../index/index',
            })
        }
    },
    getPath(apiForce = false) {
        var pages = getCurrentPages()
        var app = getApp()
        if (pages.length > 0) {
            var page = pages[pages.length - 1]
            var path = page.route

            var hasAPI = false

            var api = app.getApi()
            if (apiForce) {
                api = apiForce
            }

            if (Object.keys(page.options).length > 0) {
                path += "?"
                var options = Object.entries(page.options)
                for (var i = 0; i < options.length; i++) {
                    if (options[i][0] == 'api') {
                        hasAPI = true
                        if (options[i][1] == 'false') {
                            options[i][1] = 'tianjin'
                        }
                    }
                    path += options[i][0] + '=' + options[i][1]
                    if (i < options.length - 1) {
                        path += '&'
                    }
                }
                //add the api if needed
                if (!hasAPI) {
                    path += '&api=' + api
                }
            } else {
                //add the api
                path += '?api=' + api
            }
            return path
        }
    },
    changeAPI(api) {
        var app = getApp()
        app.loading()
        app.globalData.askedLn = false

        var api2 = {
            api,
            index: 0
        }
        app.globalData.appGoexpats.forEach((element, index) => {
            if (element.api == api) {
                app.globalData.currentIndexApi = index
                api2.index = index
            }
        })
        wx.setStorageSync('api', api2)
        app.refresh()
    },
    getApi() {
        var app = getApp()
        var api = 'none'
        if (typeof app.globalData.currentIndexApi != 'undefined' && app.globalData.currentIndexApi != 'none') {
            api = app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        }
        return api
    },
    logShare(path, moment) {
        var app = getApp()
        app.callApi({
            url: "object=content&action=logShare",
            method: "POST",
            data: {
                path,
                moment
            }
        })
    },
    onLoad() {
        var app = getApp()

        //get the page 
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        var options = page.options

        if (typeof options != 'undefined' && typeof options.api != 'undefined') {
            if (typeof app.globalData.currentIndexApi == 'undefined' ||
                app.globalData.currentIndexApi == 'none' ||
                app.globalData.appGoexpats[app.globalData.currentIndexApi].api != options.api) {
                if (options.api == 'false') {
                    options.api = 'tianjin'
                }

                var path = app.getPath(options.api)
                app.changeAPI(options.api, path)
            }
        }
        setTimeout(() => {
            if (typeof app.globalData.StatusBar == 'undefined' || this.globalData.StatusBar == 0) {
                wx.getSystemInfo({
                    success: e => {
                        this.globalData.StatusBar = e.statusBarHeight
                        let capsule = wx.getMenuButtonBoundingClientRect()
                        if (capsule) {
                            console.log('NO BAR 2')
                            this.globalData.Custom = capsule
                            this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                        } else {
                            console.log('NO BAR 1')

                            this.globalData.CustomBar = e.statusBarHeight + 50
                        }
                    }
                })
            }
        }, 100)

        //get the translation
        if (typeof page.data.ln == 'object') {
            var l = require("/services/languageService.js")
            Object.entries(page.data.ln).map(item => {
                l._t(item[1], r => {
                    var ln = page.data.ln
                    ln[item[0]] = r
                    page.setData({
                        ln
                    })
                })
            })
            var lnList = wx.getStorageSync('ln')
            page.setData({
                ln:lnList
            })
        }
    },
    apiCall(data){
        var app = getApp()
        app.loading()
        var url = 'object=' + data.object + '&action=' + data.action
        if (typeof data.extra == 'string'){
            url += data.extra
        }
        app.callApi({
            url: url,
            success: function (res) {
                app.loading(false)
                if (res.data.success){
                    data.fnExec(res.data.obj)
                } else {
                    app.modalError(res.data.message, true)
                }
            }
        })
    },
    globalData: {
        session: "",
        askUser: false,
        askLn: false,
        askedLn: false,
        getNotification: false,
        askUserFirst: true
    }
})