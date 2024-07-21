import * as placeService from './placeService'

function login(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.globalData.askUser = true
    var session = ''
    var api = wx.getStorageSync('api')

    wx.login({
        success(resL: any) {
            var cityLocation = ''
            if (app.globalData.session == '') {
                app.globalData.session = resL.code
            }
            session = app.globalData.session

            wx.getLocation({
                altitude: true,
                type: 'gcj02',
                isHighAccuracy: true,
                success(resLocation: LocationDef) {
                    if (api == null || typeof api.id == 'undefined') {
                        const location = <LocationDef>{ latitude: resLocation.latitude, longitude: resLocation.longitude }
                        placeService.getAddressFromGeo(location, r => {
                            if (app.globalData.development) {
                                app.globalData.currentApi.api = 'dev'
                                wx.showModal({
                                    confirmText: 'OK',
                                    content: r.province,
                                    showCancel: false,
                                    title: 'Province:'
                                })
                            } else {
                                switch (r.province) {
                                    case '天津市':
                                        cityLocation = 'tianjin'
                                        break;
                                    case '陕西省':
                                        cityLocation = 'xian'
                                        break;
                                    case '山东省':
                                        cityLocation = 'qingdao'
                                        break;
                                    case '广西壮族自治区':
                                        cityLocation = 'nanning'
                                        break;
                                    case '湖南省':
                                        cityLocation = 'changsha'
                                        break;
                                    default:
                                        var path = app.getPath()
                                        if (!path.includes('pages/index/index')) {
                                            wx.setStorageSync('redirection', '/' + path)
                                            wx.redirectTo({
                                                url: '/pages/index/index',
                                            })
                                        }
                                        break;
                                }
                                if (cityLocation) {
                                    app.changeAPI(cityLocation)
                                }
                            }
                        })
                    }


                },
                complete: (resLocation) => {
                    var code = resL.code
                    var data = {
                        code,
                        location: resLocation,
                        dontask: wx.getStorageSync('askAgain')
                    }
                    //get info from api
                    api = 'none'
                    if (api != null && typeof api.id != 'undefined') {
                        api = api.api
                    }

                    wx.request({
                        url: app.globalData.urlApi + 'user/get/?session=' + session + '&api=' + api,
                        method: 'POST',
                        data: data,
                        success(res2: any) {
                            var tmp = []
                            var user: User
                            if (typeof res2.data == 'string' || res2.data.success === false) {
                                user = {
                                    nickName: 'nouser',
                                    wechatId: 'undefined',
                                    account: 'noPermission',
                                    session: '',
                                    uid: 1,
                                    code,
                                    location: <LocationDef>resLocation,
                                    isAdmin: false,
                                    userImg: '',
                                    dontask: false,
                                    city: ''
                                }
                                wx.setStorageSync('user', user)
                                app.globalData.askUser = false
                                checkUser(user, fnExec)
                            } else if (typeof res2.data.obj != 'undefined' && res2.data.obj.account == 'blacklist') {
                                user = {
                                    account: 'blacklisted',
                                    uid: 1,
                                    wechatId: res2.data.obj.wechatId,
                                    code,
                                    session: session,
                                    location: <LocationDef>resLocation,
                                    nickName: '',
                                    isAdmin: false,
                                    userImg: '',
                                    dontask: false,
                                    city: ''
                                }
                                wx.setStorageSync('user', user)

                                app.showModal({
                                    confirmText: 'MODAL_OK',
                                    content: 'MODAL_ACCOUNT_BLACLISTED',
                                    showCancel: false,
                                    title: 'MODAL_ERROR',
                                    success: () => {
                                        wx.previewImage({
                                            urls: [app.globalData.urlApi + 'api//dist/pictures/mike_' + api.api + '.png']
                                        })
                                        checkUser(user, fnExec)
                                    },
                                })
                                app.globalData.askUser = false
                            } else {
                                tmp = res2.data.obj
                                tmp.location = resLocation
                                tmp.session = session
                                var user = tmp as User
                                app.globalData.askUser = false
                                checkUser(user, fnExec)

                                //test if the user.userImg contain "http://tmp" or "wxfile://"
                                if (user.userImg && user.userImg.includes('http://tmp') || user.userImg.includes('wxfile')) {
                                    wx.downloadFile({
                                        url: user.userImg,
                                        success(res: WechatMiniprogram.DownloadFileSuccessCallbackResult) {
                                            if (res.statusCode === 200) {
                                                var api = wx.getStorageSync('api')
                                                wx.uploadFile({
                                                    url: app.globalData.urlApi + 'user/uploadImage/?code=' + user.wechatId + '&api=' + api.api,
                                                    filePath: res.tempFilePath,
                                                    name: 'file',
                                                    formData: {
                                                        'code': user.wechatId,
                                                    },
                                                    complete() {
                                                        app.refresh()
                                                    }
                                                })
                                            }
                                        }
                                    })
                                } else {
                                    wx.setStorageSync('user', user)
                                }
                            }
                        },
                        fail() {
                            var user: User
                            user = {
                                account: 'noregistered',
                                uid: 1,
                                wechatId: '',
                                code: '',
                                session: session,
                                location: <LocationDef>resLocation,
                                nickName: 'anonymous',
                                isAdmin: false,
                                userImg: '',
                                dontask: false,
                                city: ''
                            }
                            wx.setStorageSync('user', user)

                            app.globalData.askUser = false
                            checkUser(user, fnExec)
                        }
                    })
                }
            })
        },
        fail() {
            var user: User
            user = {
                nickName: 'nouser',
                wechatId: 'undefined',
                account: 'noPermission',
                code: '',
                session: '',
                uid: 1,
                location: <LocationDef>{
                    latitude: 0,
                    longitude: 0
                },
                isAdmin: false,
                userImg: '',
                dontask: false,
                city: ''
            }
            wx.setStorageSync('user', user)

            app.globalData.askUser = false
            checkUser(user, fnExec)

            wx.showToast({
                title: 'finished',
            })
        }
    })
}

function checkUser(userData: User, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()

    //dont check the user anymore
    app.globalData.askUserFirst = false

    //get the user in the cache
    var user = wx.getStorageSync('user') || null

    //test the difference bettwen the two object
    var fields = [
        'uid',
        'email',
        'fellowOfficialAccount',
        'hasBanner',
        'isAdmin',
        'isModerated',
        'isOwner',
        'isCityManager',
        'name',
        'userImg',
        'username',
        'wechatId',
        'city',
        'cityDisplay'
    ]

    var testSame = true
    if (user === null) {
        testSame = false;
    } else {
        fields.forEach((e) => {
            if (userData[e as keyof User] !== user[e as keyof User]) {
                testSame = false;
            }
        });
    }

    if (testSame) {
        fnExec(user)
    } else {
        wx.setStorageSync('user', userData)
        app.refresh()
        fnExec(user)
    }

    const dontask = wx.getStorageSync('askAgain')
    if (dontask == 0 || dontask == null && userData['dontask'] === true) {
        wx.setStorageSync('askAgain', true)
    }
}

function getUser(fnExec = function (_userData: User) { }) {
    let app = getApp<IAppOption>()

    var user = wx.getStorageSync('user') || null
    if (user == null) {
        if (app.globalData.askUser) {
            setTimeout(function () {
                getUser(fnExec)
            }, 200)
        } else {
            login(fnExec)
        }
    } else {
        var api = wx.getStorageSync('api') || null
        if (user.city != '' && (api == null || typeof api.id == 'undefined')) {
            var data = {
                object: 'content',
                action: 'getCities',
                fnExec: (res: any) => {
                    var test = true
                    res.forEach((element: any) => {
                        if (element.api == user.city) {
                            test = false
                            app.changeAPI(element)
                        }
                    });
                    if (test) {
                        fnExec(user)
                    }
                }
            }
            app.apiCall(data, true)
        } else {
            fnExec(user)
        }
    }

    //ask to check the user information asynchronisly
    if (app.globalData.askUserFirst && !app.globalData.askUser) {
        login(function (_r: any) { })
    }
}

function createAccount(userData: User) {
    let app = getApp<IAppOption>()
    wx.login({
        success(resL: any) {
            var code = resL.code
            var data = {
                code: code,
                alias: userData.nickName,
                img: userData.userImg
            }
            app.loading()
            app.callApi({
                url: 'user/create/',
                method: 'POST',
                data: data,
                success(res: resGoexpatsApi) {
                    app.loading(false)
                    if (res.data.success == true) {
                        wx.showToast({
                            title: 'Success!',
                            icon: 'success',
                            duration: 2000
                        })
                        var u = wx.getStorageSync('user') || {}
                        u.code = res.data.obj.code
                        u.wechatId = res.data.obj.code
                        wx.setStorageSync('user', u)
                    } else {
                        app.modalError(res.data.message)
                    }
                },
                fail() {
                    app.loading(false)
                }
            })
        }
    })
}

function getUnreadNotification() {
    // if (!app.globalData.getNotification) {
    //     getUser(function (userData) {
    //         app.callApi({
    //             url: 'user/getUnreadNotification',
    //             success(res2) {
    //                 if (res2.data.success) {
    //                     var closeNotification = $wuxNotification().show({
    //                         title: 'Review completed : ' + res2.data.obj.title + ' - ' + res2.data.obj.date,
    //                         text: res2.data.obj.message,
    //                         duration: 8000,
    //                         data: res2.data.obj,
    //                         onClick(data) {
    //                             app.navigate2({
    //                                 url: '../page/go?id=' + data.lid,
    //                             })
    //                         },
    //                     })
    //                     closeNotification.then(() => {
    //                         getUnreadNotification()
    //                     })
    //                 } else {
    //                     app.globalData.getNotification = false
    //                 }
    //             }
    //         })
    //     })
    // }
}

function getShop(uid: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'classified/getShop/?uid=' + uid,
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
            }
        }
    })
}

function userGetNbNotification(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()

    getUser(userData => {
        if (userData.account == 'registered') {
            app.callApi({
                url: 'user/getNotificationNB/',
                success: (res: resGoexpatsApi) => {
                    if (res.data.success) {
                        fnExec(res.data.obj)
                    }
                }
            })
        } else {
            var ret = {
                notification: 0,
                message: 0,
                stuff: 0
            }
            fnExec(ret)
        }
    })
}

function getNotification(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'user/getNotification/',
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
            app.loading(false)
            app.callApi({
                url: 'user/viewNotification/',
            })
        }
    })
}

function getCOntactClassfied(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'user/getCOntactClassfied/',
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getMyStuff(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'classified/getMyStuff/',
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getAmountMoney(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'wallet/getAmountAvailable/',
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj.total)
            app.loading(false)
        }
    })
}

function withdraw(fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'wallet/withdraw/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.showModal({
                    confirmText: "MODAL_OK",
                    content: 'MODAL_RECEIVE_MONEY_WALLET',
                    showCancel: false,
                    title: 'MODAL_TRANSACTION_SUCCEED',
                    success: () => {
                        fnExec()
                    },
                })
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    confirmText: "MODAL_OK",
                    content: res.data.message,
                    showCancel: false,
                    success: () => {
                        fnExec()
                    },
                })
            }
            fnExec()
        }
    })
}

function search(query: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'user/search/?q=' + query,
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
        },
        complete() {
            app.loading(false)
        },
    })
}

function getContent(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'user/getContent/?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function saveGroups(id: number, groups: any) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'user/saveGroups/?id=' + id,
        data: {
            groups
        },
        method: "POST"
    })
}

function save(data: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'user/save/',
        method: 'POST',
        data: data,
        success(res: resGoexpatsApi) {
            app.loading(false)

            if (res.data.success == true) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
        }
    })
}

function isMikeFriend(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'user/isMikeFriend/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getArticlesUnread(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'user/getArticlesUnread/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function showMikeModal() {
    let app = getApp<IAppOption>()
    var api = wx.getStorageSync('api')
    getUser(user => {
        app.showModal({
            confirmText: 'MODAL_OK',
            content: 'MODAL_ACCOUNT_BLACLISTED',
            extra: " id:" + user.uid,
            showCancel: false,
            title: 'MODAL_ERROR',
            success: () => {
                wx.previewImage({
                    urls: [app.globalData.mediasUrl + 'mike_' + api.api + '.png']
                })
            },
        })
    })
}

function isFellowingOfficialAccountPlus(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'user/isFellowingOfficialAccountPlus',
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function saveAvatar(wechatId: number) {
    let app = getApp<IAppOption>()
    app.loading()
    app.globalData.isChoosingImage = true

    wx.chooseMedia({
        count: 1,
        sizeType: ['original', 'compressed'],
        sourceType: ['album', 'camera'],
        mediaType: ['image'],
        success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
            var api = wx.getStorageSync('api')
            app.globalData.isChoosingImage = false
            var tempFilePaths = res.tempFiles
            wx.uploadFile({
                url: app.globalData.urlApi + 'user/uploadImage/?code=' + wechatId + '&api=' + api.api,
                filePath: tempFilePaths[0].tempFilePath,
                name: 'file',
                formData: {
                    'code': wechatId,
                },
                complete() {
                    login(function () {
                        app.refresh()
                    })
                }
            })
        },
        complete() {
            app.loading(false)
        },
    })
}

function deleteProfile() {
    let app = getApp<IAppOption>()

    app.callApi({
        url: 'user/deleteProfile',
        success() {
            wx.showToast({
                title: 'Profile deleted',
                duration: 2000,
                mask: false,
            })
            wx.removeStorageSync('user')
            wx.removeStorageSync('isAdmin')
            wx.removeStorageSync('language')
            wx.removeStorageSync('city')
            wx.reLaunch({
                url: '/pages/index/index'
            })
        }
    })
}

export { getUser, login, createAccount, getUnreadNotification, getShop, userGetNbNotification, getNotification, getCOntactClassfied, getMyStuff, getAmountMoney, withdraw, search, getContent, saveGroups, save, isMikeFriend, getArticlesUnread, showMikeModal, isFellowingOfficialAccountPlus, saveAvatar, deleteProfile }