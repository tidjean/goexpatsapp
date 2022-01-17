//app.js
App({
    onLaunch: function (l) {
        //load the cloud
        wx.cloud.init({
            env: 'cloud1-5g21jdhja55d9a7c'
        })

        wx.loadFontFace({
            family: 'Varela Round',
            source: 'url("https://tianjin.goexpats.com/components/com_goexpatsapi/ticketfont.ttf")'
        })

        //load the configuration variable
        var jConf = require('/appConfigLocal.js')
        this.globalData = Object.assign(this.globalData, jConf.conf);

        this.globalData.appGoexpats.push({
            api: "dev",
            name: "Dev",
            officialAccount: "Dev GoExpasts+"
        })


        //set the navigation default title
        wx.setNavigationBarTitle({
            title: 'GoExpats',
        })

        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        //clear the cache
        var api = wx.getStorageSync('api')
        var ln = wx.getStorageSync('ln')
        var ln_hash = wx.getStorageSync('ln_hash')
        var user = wx.getStorageSync('user')
        wx.clearStorageSync()
        wx.setStorageSync('api', api)
        wx.setStorageSync('ln', ln)
        wx.setStorageSync('ln_hash', ln_hash)
        wx.setStorageSync('user', user)

        this.globalData.currentIndexApi = api.index

        //check if share to force to link to the API
        this.testApi(l)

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
    onShow(l) {
        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        this.testApi(l)
    },
    testApi(l) {
        var app = this

        //update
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

        console.log(l)
        var api = wx.getStorageSync('api') || null
        if (typeof l.query.api != 'undefined') {
            var api = l.query.api

            if (api == 'false') {
                api = 'tianjin'
            }

            //get api index
            if (api == 'dev') {
                api = 'tianjin'
            }

            var api2 = {
                api,
                index: 0
            }

            this.globalData.appGoexpats.forEach((element, index) => {
                if (element.api == api) {
                    this.globalData.currentIndexApi = index
                    api2.index = index
                }
            });
            wx.setStorageSync('api', api2)
        }

        //check if it's a link to the old app
        else if (app.globalData.isChoosingImage != true, l.scene != '1001' && l.scene != '1089' && l.scene != '1027') {
            app.globalData.currentIndexApi = 0
            var api2 = {
                api: "tianjin",
                index: 0
            }
            wx.setStorageSync('api', api2)
        }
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

                var api = 'none'
                if (typeof app.globalData.currentIndexApi != 'undefined') {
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
                if (key != 'api') {
                    url = url + key + "=" + page.options[key] + "&"
                }
            }
        }
        this.loading(false)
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
    changeAPI(api, path = null) {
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
        });

        wx.setStorageSync('api', api2)

        //reload user
        app.user = {}
        var user = require('/services/user.js')
        user.login(() => {
            if (path) {
                if (path.substring(0, 1) != '/') {
                    path = '/' + path
                }
                wx.reLaunch({
                    url: path,
                })
            } else {
                app.refresh()
            }
        })
    },
    getApi() {
        var app = getApp()
        var api = 'none'
        if (typeof app.globalData.currentIndexApi != 'undefined' && app.globalData.currentIndexApi != 'none') {
            api = app.globalData.appGoexpats[app.globalData.currentIndexApi].api
        }
        return api
    },

    onLoad(options) {
        var app = getApp()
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
                            this.globalData.Custom = capsule
                            this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                        } else {
                            this.globalData.CustomBar = e.statusBarHeight + 50
                        }
                    }
                })
            }
        }, 500);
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