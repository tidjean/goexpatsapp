import * as jConf from './appConfigLocal';
import * as l from "./services/languageService";
import * as userService from './services/userService';
import * as messageService from './services/messageService';

//app.ts

App<IAppOption>({
    globalData: {
        StatusBar: 0,
        Custom: {},
        CustomBar: 0,
        askUserFirst: false,
        userReady: false,
        apiQueue: [],
        urlApi: '',
        session: '',
        mediasUrl: '',
        askedLn: false,
        subscription: {},
        currentApi: '',
        support: ''
    },

    onLaunch() {
        //load the cloud
        // wx.cloud.init({
        //     env: 'cloud1-5g21jdhja55d9a7c'
        // })

        if (wx.canIUse('getUpdateManager')) {
            const updateManager = wx.getUpdateManager()
            if (typeof updateManager != 'undefined') {
                updateManager.onCheckForUpdate(function (res: any) {
                    if (res.hasUpdate) {
                        updateManager.onUpdateReady(function () {
                            wx.showModal({
                                title: 'New version',
                                content: 'Update the app to get the last functionalities',
                                showCancel: false,
                                confirmText: "OK",
                                success(res:any) {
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
            try {
                // Use getSystemInfoSync for better compatibility
                const systemInfo = wx.getSystemInfoSync()
                this.globalData.StatusBar = systemInfo.statusBarHeight
                let capsule = wx.getMenuButtonBoundingClientRect()
                if (capsule) {
                    this.globalData.Custom = capsule
                    this.globalData.CustomBar = capsule.bottom + capsule.top - systemInfo.statusBarHeight
                } else {
                    this.globalData.CustomBar = systemInfo.statusBarHeight + 50
                }
            } catch (error) {
                console.error('Error getting system info:', error)
            }
        }, 100);

        this.globalData = Object.assign(this.globalData, jConf.conf);
        this.globalData = Object.assign(this.globalData, jConf.conf)

        //set the navigation default title
        wx.setNavigationBarTitle({
            title: 'GoExpats',
        })

        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        // Initialize user service to check session and load user data
        console.log('=== STARTING USER SERVICE INITIALIZATION ===');
        userService.userService.initialize().then(() => {
            console.log('=== USER SERVICE INITIALIZED SUCCESSFULLY ===');
        }).catch((error) => {
            console.error('=== FAILED TO INITIALIZE USER SERVICE ===', error);
        });

        //clear the cache
        var keysKeep = ['api', 'ln', 'ln_hash', 'user', 'askAgain', 'language', 'redirection', 'isAdmin']
        var valuesKeep: { [key: string]: any } = {} // Specify the type of valuesKeep as an object with string keys and any values
        keysKeep.forEach(element => {
            var replacement = (element == 'language') ? 'en' : null
            valuesKeep[element] = wx.getStorageSync(element) || replacement
        })
        wx.clearStorageSync()
        keysKeep.forEach(element => {
            wx.setStorageSync(element, valuesKeep[element])
        })

        //check if share to force to link to the API
        this.testApi()

        wx.request({
            url: this.globalData.urlApi + 'content/getLanguageHash/?ln=en',
            success(res: WechatMiniprogram.RequestSuccessCallbackResult) {
                const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
                if (data.obj.hash != wx.getStorageSync('ln_hash')) {
                    wx.setStorageSync('ln_hash', data.obj.hash)
                    wx.setStorageSync('ln', null)
                }
            },
        })

        var u = wx.getStorageSync('user') || null
        const user = (typeof u != 'undefined' && u != null) ? u.uid : 0

        //contain the launchoption object "l" and the object "user" into one new object
        const data = Object.assign(l, {
            user
        })

        wx.request({
            url: this.globalData.urlApi + 'content/logEnter/',
            method: 'POST',
            data
        })
    },
    onShow() {
        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true
        
        // Check user session when app becomes active
        userService.userService.checkSession().then((isValid) => {
            if (!isValid) {
                console.log('Session expired, clearing user data');
                wx.setStorageSync('user', null);
            }
        }).catch((error) => {
            console.error('Error checking session in onShow:', error);
        });
        
        this.testApi()
    },
    testApi() {
        setTimeout(() => {
            try {
                const systemInfo = wx.getSystemInfoSync()
                this.globalData.StatusBar = systemInfo.statusBarHeight
                let capsule = wx.getMenuButtonBoundingClientRect()
                if (capsule) {
                    this.globalData.Custom = capsule
                    this.globalData.CustomBar = capsule.bottom + capsule.top - systemInfo.statusBarHeight
                } else {
                    this.globalData.CustomBar = systemInfo.statusBarHeight + 50
                }
            } catch (error) {
                console.error('Error getting system info in testApi:', error)
            }
        }, 100);
    },

    onPageNotFound(res: any) {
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

    ln(key: string | { [key: string]: string; } | string[], fnExec: (str: string) => void, params: any[] = []) {
        l._t(key, (_r: string) => fnExec(_r), params);
    },

    //call api
    callApi(data: any, noUser = false) {
        const app = getApp<IAppOption>()

        // var app = getApp()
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

        // Vérifier si c'est un appel user/get (authentification)
        const isUserGetCall = data.url.includes('object=user') && data.url.includes('action=get');
        
        if (isUserGetCall) {
            console.log('=== DETECTED USER/GET CALL ===', data.url);
        }
        
        // Vérifier si l'utilisateur est prêt (sauf pour les appels qui n'en ont pas besoin)
        if (!app.globalData.userReady && !noUser && !data.url.includes('content/getLanguage') && !isUserGetCall) {
            console.log('User not ready, queuing API call:', data.url);
            // Ajouter à la queue au lieu d'exécuter immédiatement
            if (!app.globalData.apiQueue) {
                app.globalData.apiQueue = [];
            }
            app.globalData.apiQueue.push({
                ...data,
                url: base + data.url, // Préparer l'URL de base
                _needsUserCode: true // Marquer que cet appel aura besoin du code utilisateur
            });
            return; // Ne pas exécuter maintenant
        }

        //reload user if blacklisted
        var successFn = function (_data: object) { }
        if (typeof data.success == 'function') {
            successFn = data.success
        }
        var success2 = function (data: any) {
            if (data.data.user == 'reload') {
                wx.setStorageSync('user', null)
                userService.login(() => app.refresh())
            } else {
                successFn(data)
            }
        }
        data.success = success2

        if (typeof data.complete == 'undefined') {
            data.complete = () => { app.loading(false) }
        }

        if (data.url.includes('content/getLanguage/?ln=') !== false || noUser) {
            const sym = data.url.includes('?') ? '&' : '?'
            data.url = base + data.url + sym + 'session=' + app.globalData.session
            wx.request(data)
        } else if (isUserGetCall) {
            // Pour les appels user/get, récupérer directement l'utilisateur (même temporaire)
            console.log('=== PROCESSING USER/GET CALL ===');
            const cachedUser = wx.getStorageSync('user');
            console.log('=== CACHED USER FOR USER/GET ===', cachedUser);
            
            let userCode = '';
            if (cachedUser && cachedUser.wechatId) {
                userCode = cachedUser.wechatId;
                console.log('=== FOUND wechatId ===', userCode);
            } else if (cachedUser && cachedUser.code) {
                userCode = cachedUser.code;
                console.log('=== FOUND code ===', userCode);
            } else {
                console.log('=== NO CODE FOUND IN CACHED USER ===', cachedUser);
            }
            
            console.log('=== USING CODE FOR USER/GET ===', userCode);
            const sym = data.url.includes('?') ? '&' : '?'
            data.url = base + data.url + sym + 'code=' + userCode + '&session=' + app.globalData.session + '&api=' + api.api
            console.log('=== FINAL USER/GET URL ===', data.url);
            wx.request(data)
        } else
            userService.getUser(function (userData: User) {
                console.log('callApi: userData received:', userData);
                if (userData == null) {
                    userData = <User>{
                        wechatId: ''
                    }
                }
                console.log('callApi: using wechatId as code:', userData.wechatId);
                const sym = data.url.includes('?') ? '&' : '?'
                data.url = base + data.url + sym + 'code=' + userData.wechatId + '&session=' + app.globalData.session + '&api=' + api.api
                console.log('callApi: final URL:', data.url);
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
            pages.forEach(p => {
                p.setData({
                    showLoading: false
                })
            })
            wx.hideNavigationBarLoading()
        }
    },
    //redirect after post
    redirect(red = '') {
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

        //test if page.options is not empty


        if (Object.keys(page.options).length !== 0) {
            url += "?";
            Object.keys(page.options).forEach((key) => {
                const value = page.options[key];
                if (key !== 'api') {
                    url = url + key + "=" + value + "&";
                }
            });
        }
        wx.redirectTo({
            url: url
        });
        this.loading(false);
        wx.redirectTo({
            url,
            fail: () => {
                wx.reLaunch({
                    url
                })
            },
        })
    },

    checkImageExtension(file) {
        const fileTmp = file.split('.')
        var extension = fileTmp[fileTmp.length - 1]
        var list = ['png', 'jpeg', 'jpg', 'gif', 'svg']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },
    checkVideoExtension(file) {
        const fileTmp = file.split('.')
        var extension = fileTmp[fileTmp.length - 1]
        var list = ['mp4', '3gp', 'm3u8']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },

    showModal(params: { title: string; content: string; cancelText?: string | undefined; confirmText: string; extra?: string | undefined; showCancel?: boolean | undefined; success?: ((res: any) => void) | undefined; complete?: ((res: any) => void) | undefined; }, d = []) {
        if (typeof params.cancelText == 'undefined') {
            params.cancelText = ''
        }
        this.ln({ title: params.title, content: params.content, cancelText: params.cancelText, confirmText: params.confirmText }, strs => {
            if (typeof strs == 'object') {
                params.title = strs['title']
                params.content = strs['content']
                if (params.extra != null) {
                    params.content += params.extra
                }
                params.cancelText = strs['cancelText']
                params.confirmText = strs['confirmText']

            } else {
                params.title = strs[0]
                params.content = strs[1]
                params.content += params.extra
                params.cancelText = strs[2]
                params.confirmText = strs[3]
            }

            //test is params.canceltext is more than 4 caractere, if yes, cut to 4..
            if (params.cancelText.length > 4) {
                params.cancelText = params.cancelText.substr(0, 4)
            }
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
                success() {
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
    getPath(): string {
        var pages = getCurrentPages()
        var app = getApp()
        if (pages.length > 0) {
            var page = pages[pages.length - 1]
            var path = page.route

            var hasAPI = false

            var api = app.getApi()
            // if (apiForce) {
            //     api = apiForce
            // }

            if (Object.keys(page.options).length > 0) {
                path += "?"
                var options = Object.keys(page.options)
                for (var i = 0; i < options.length; i++) {
                    var key = options[i]
                    var value = page.options[key]
                    if (key == 'api') {
                        hasAPI = true
                        if (value == 'false') {
                            value = 'tianjin'
                        }
                    }
                    path += key + '=' + value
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
        return ''
    },
    changeAPI(api) {
        var app = getApp()
        app.loading()
        app.globalData.askedLn = false

        //get cities if api is type of string
        if (typeof api == 'string') {
            var data = {
                object: 'content',
                action: 'getCities',
                fnExec: (res: Array<any>) => {
                    res.forEach(element => {
                        if (element.api == api) {
                            api = element
                            wx.setStorageSync('api', api)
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
    onLoad(redirectApi) {
        var app = getApp()

        //get the page 
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        var options: any = page.options
        var api = wx.getStorageSync('api')

        if (typeof options != 'undefined' && typeof options.api != 'undefined') {
            if (api != null && api.api != options.api) {
                if (options.api == 'false') {
                    options.api = 'tianjin'
                }
            }
        }

        if (redirectApi) {
            if (typeof options.api === 'object' && options.api !== null) {
                options.api = options.api[0];
            } else if (typeof options.api === 'string' && options.api !== api.api) {
                app.changeAPI(options.api);
            }
        }

        setTimeout(() => {
            if (typeof app.globalData.StatusBar == 'undefined' || this.globalData.StatusBar == 0) {
                try {
                    const systemInfo = wx.getSystemInfoSync()
                    this.globalData.StatusBar = systemInfo.statusBarHeight
                    let capsule = wx.getMenuButtonBoundingClientRect()
                    if (capsule) {
                        this.globalData.Custom = capsule
                        this.globalData.CustomBar = capsule.bottom + capsule.top - systemInfo.statusBarHeight
                    } else {
                        this.globalData.CustomBar = systemInfo.statusBarHeight + 50
                    }
                } catch (error) {
                    console.error('Error getting system info in onLoad:', error)
                }
            }
        }, 100)

        //get the translation
        var ln = page.data.ln
        if (typeof page.data.ln === 'object') {
            Object.keys(page.data.ln).map((key) => {
                const item = [key, page.data.ln[key]];
                l._t(item[1], (_r: any) => {
                    if (typeof ln !== 'undefined' && ln !== null) {
                        ln[item[0]] = _r;
                        page.setData({
                            ln,
                        });
                    }
                });
            });
        }

        var lnList = wx.getStorageSync('ln')

        //get the user
        let user = {}
        userService.getUser((userData: User) => {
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
            success(res: any) {
                app.loading(false);
                if (res.data.success) {
                    if (typeof data.fnExec !== 'function') {
                        data.fnExec = function () { };
                    }
                    if (typeof res.data.pagination !== 'undefined') {
                        data.fnExec(res.data.obj, res.data.pagination);
                    } else {
                        data.fnExec(res.data.obj);
                    }
                } else {
                    app.modalError(res.data.message, true);
                }
            }
        }, noUser)
    },
    share() {
        var app = getApp()
        var page = getCurrentPages()[getCurrentPages().length - 1]
        var img = ''
        var card = { medias: [] as MediaDef[], path: '', title: '' }

        Object.keys(page.data).forEach(key => {
            const prop = page.data[key];
            if (prop && typeof prop === 'object' && Array.isArray(prop.medias)) {
                prop.medias.forEach((element: MediaDef) => {
                    if (element.type == 'photo') {
                        img = element.src || ''
                    }
                });

                //test if prop is title
                card.title = prop.title
            }

        });

        if (img == '') {
            img = app.globalData.mediasUrl + '/reviews/photos/defaultImage2.jpg2'
        }

        return {
            path: app.getPath(),
            title: card.title,
            imageUrl: img
        }
    },
    sendMessage(uid: any, message: string, fnExec?: (_r: any) => void): void {
        messageService.sendMessage(uid, message, fnExec || function (_r: any) { })
    },
    
    // Optional methods required by IAppOption interface
    initializeApp() {
        // Initialize user service for authentication
        userService.userService.initialize().then(() => {
            console.log('User service initialized in initializeApp');
        }).catch((error) => {
            console.error('Failed to initialize user service in initializeApp:', error);
        });
    },
    
    setupSystemInfo() {
        // Optional system info setup method  
    },
    
    setupAuthentication() {
        // Optional authentication setup method
    }
})