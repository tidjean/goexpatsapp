//app.js
App({
    onLaunch: function (l) {
        //load the cloud
        // wx.cloud.init({
        //     env: 'cloud1-5g21jdhja55d9a7c'
        // })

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
                        updateManager.onUpdateFailed(function () { })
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
                    } else {
                        this.globalData.CustomBar = e.statusBarHeight + 50
                    }
                }
            })
        }, 100);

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
        var keysKeep = ['api', 'ln', 'ln_hash', 'user', 'askAgain', 'language', 'redirection', 'isAdmin']
        var valuesKeep = {}
        keysKeep.forEach(element => {
            var replacement = (element == 'language') ? 'en' : null
            valuesKeep[element] = wx.getStorageSync(element) || replacement
        })
        wx.clearStorageSync()
        keysKeep.forEach(element => {
            wx.setStorageSync(element, valuesKeep[element])
        })

        //check if share to force to link to the API
        this.testApi(l)

        wx.request({
            url: this.globalData.urlApi + 'content/getLanguageHash/?ln=en',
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
            url: this.globalData.urlApi + 'content/logEnter/',
            method: 'POST',
            data: l
        })
    },
    onShow(l) {
        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true
        this.testApi(l)
    },
    testApi() {
        setTimeout(() => {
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
        }, 100);
    },

    onPageNotFound(res) {
        var url = ''
        switch (res.path) {
            case 'subpackage/reviews/review_post':
                url = '/subpackage_admin/addListing/addListing?review&id=' + res.query.id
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

    ln(key, fnExec = function () { }, params = []) {
        var l = require("/services/languageService.js")
        l._t(key, fnExec, params)
    },

    //call api
    callApi(data, noUser = false) {
        var app = getApp()
        var user = require('/services/user.js')
        var jConf = require('/appConfigLocal.js')
        var base = app.globalData.urlApi
        var api = wx.getStorageSync('api')
        if (api == null) {
            api = {
                api: 'none'
            }
        }

        if (typeof app.globalData.urlApi == 'undefined') {
            base = jConf.conf.urlApi
        }

        //reload user if blacklisted
        var successFn = function () { }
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

        if (data.url.includes('content/getLanguage/?ln=') !== false || noUser) {
            const sym = data.url.includes('?') ? '&' : '?'
            data.url = base + data.url + sym + 'session=' + app.globalData.session
            wx.request(data)
        } else
            user.getUser(function (userData) {
                if (userData == null) {
                    userData = {
                        wechatId: ''
                    }
                }
                const sym = data.url.includes('?') ? '&' : '?'
                data.url = base + data.url + sym + 'code=' + userData.wechatId + '&session=' + app.globalData.session + '&api=' + api.api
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
            wx.redirectTo({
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

        if (page.options != {}) {
            url += "?"
            Object.entries(page.options).forEach(([key, value]) => {
                if (key != 'api') {
                    url = url + key + "=" + value + "&"
                }
            })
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
            if (typeof params.extra == 'string') {
                params.content += params.extra
            }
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
        console.log('api=', api)
        var app = getApp()
        app.loading()
        app.globalData.askedLn = false

        //get cities if api is type of string
        console.log(typeof api)
        if (typeof api == 'string') {
            var data = {
                object: 'content',
                action: 'getCities',
                fnExec: res => {
                    console.log(res)
                    res.forEach(element => {
                        console.log(element, api)
                        if (element.api == api) {
                            api = element
                            wx.setStorageSync('api', api)
                            console.log('api2=', api)
                            var path = wx.getStorageSync('redirection');
                            if (path) {
                                wx.removeStorageSync('redirection')
                                app.redirect(path)
                            } else {
                                app.refresh()
                            }
                        }
                    });
                }
            }
            app.apiCall(data)
        } else {
            wx.setStorageSync('api', api)
            var path = wx.getStorageSync('redirection');
            if (path) {
                wx.removeStorageSync('redirection')
                app.redirect(path)
            } else {
                app.refresh()
            }
        }

    },
    getApi() {
        var api = wx.getStorageSync('api')
        if (api != null && typeof api.id != 'undefined') {
            api = api.api
        } else {
            api = 'none'
        }
        return api
    },
    logShare(path, moment) {
        var app = getApp()
        app.callApi({
            url: "content/logShare/",
            method: "POST",
            data: {
                path,
                moment
            }
        })
    },
    onLoad(redirectApi = false) {
        var app = getApp()

        //get the page 
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        var options = page.options
        var api = wx.getStorageSync('api')

        if (typeof options != 'undefined' && typeof options.api != 'undefined') {
            if (api != null && api.api != options.api) {
                if (options.api == 'false') {
                    options.api = 'tianjin'
                }
            }
        }

        console.log('iiiii', options, redirectApi)
        if (redirectApi) {
            if (typeof options.api == 'object') {
                options.api = options.api[0]
            }
            console.log(options, typeof options.api, api.api)
            if (typeof options.api == 'string' && options.api != api.api) {
                console.log('change', options.api, 'to', api.api)
                app.changeAPI(options.api)
            }
        }

        setTimeout(() => {
            if (typeof app.globalData.StatusBar == 'undefined' || this.globalData.StatusBar == 0) {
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
            }
        }, 100)

        //get the translation
        var l = require("/services/languageService.js")
        var ln = page.data.ln
        if (typeof page.data.ln == 'object') {
            Object.entries(page.data.ln).map(item => {
                l._t(item[1], r => {

                    if (typeof ln != 'undefined' && ln != null) {
                        ln[item[0]] = r
                        page.setData({
                            ln
                        })
                    }
                })
            })
        }
        var lnList = wx.getStorageSync('ln')

        //get the user
        var userService = require('/services/user.js')

        let user = {}
        userService.getUser((userData) => {
            user = userData
        })

        page.setData({
            ln: {
                ...lnList,
                ...page.data.ln
            },
            user
        })
    },
    apiCall(data, noUser = false) {
        var app = getApp()
        app.loading()
        var url = data.object + '/' + data.action + '/'
        if (typeof data.extra == 'string') {
            url += data.extra
        }

        var method = typeof data.data != 'undefined' ? "POST" : "GET"
        var dataS = typeof data.data != 'undefined' ? data.data : null

        app.callApi({
            url: url,
            method,
            data: dataS,
            success: function (res) {
                app.loading(false)
                if (res.data.success) {
                    if (typeof data.fnExec != 'function') {
                        data.fnExec = function () { }
                    }
                    data.fnExec(res.data.obj)
                } else {
                    app.modalError(res.data.message, true)
                }
            }
        }, noUser)
    },

    globalData: {
        session: "",
        askUser: false,
        askLn: false,
        askedLn: false,
        getNotification: false,
        askUserFirst: true,
        appGoexpats: [],
    }
})