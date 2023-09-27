var app = getApp()

function login(fnExec = function () { }) {
    var that = this
    app.globalData.askUser = true
    var session = ''

    wx.login({
        success: function (resL) {
            var cityLocation = ''
            if (app.globalData.session == '') {
                app.globalData.session = resL.code
            }
            session = app.globalData.session

            var code = resL.code
            wx.getLocation({
                altitude: true,
                type: 'gcj02',
                isHighAccuracy: true,
                complete: function (resLocation) {
                    var api = wx.getStorageSync('api')
                    if (api == null || typeof api.id == 'undefined') {
                        var placeService = require('./placeService.js')
                        placeService.getAddressFromGeo(resLocation, r => {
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
                                    app.changeAPI(cityLocation, app.getPath())
                                }
                            }
                        })
                    }

                    var data = {
                        code,
                        location: resLocation
                    }
                    //get info from api
                    var api = 'none'
                    if (api != null && typeof api.id != 'undefined') {
                        api = api.api
                    }
                    data.dontask = wx.getStorageSync('askAgain')
                    wx.request({
                        url: app.globalData.urlApi + 'user/get/?session=' + session + '&api=' + api,
                        method: 'POST',
                        data: data,
                        success: function (res2) {
                            var tmp = []

                            if (typeof res2.data == 'string' || res2.data.success == false) {
                                var user = {
                                    nickName: 'nouser',
                                    wechatId: 'undefined',
                                    account: 'noPermission',
                                    session: '',
                                    uid: 1,
                                    code,
                                    location: {},
                                    isAdmin: false
                                }
                                wx.setStorageSync('user', user)
                                app.globalData.askUser = false
                                checkUser(user, fnExec)
                            } else if (typeof res2.data.obj != 'undefined' && res2.data.obj.account == 'blacklist') {
                                var user = {
                                    account: 'blacklisted',
                                    uid: 1,
                                    wechatId: res2.data.obj.wechatId,
                                    code,
                                    session: session,
                                    location: resLocation,
                                    nickName: '',
                                    isAdmin: false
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
                                var user = tmp
                                app.globalData.askUser = false
                                checkUser(user, fnExec)

                                //test if the user.userImg contain "http://tmp" or "wxfile://"
                                if (user.userImg && user.userImg.includes('http://tmp') || user.userImg.includes('wxfile')) {
                                    wx.downloadFile({
                                        url: user.userImg,
                                        success: function (res) {
                                            if (res.statusCode === 200) {
                                                var api = wx.getStorageSync('api')
                                                wx.uploadFile({
                                                    url: app.globalData.urlApi + 'user/uploadImage/?code=' + user.wechatId + '&api=' + api.api,
                                                    filePath: res.tempFilePaths,
                                                    name: 'file',
                                                    formData: {
                                                        'code': user.wechatId,
                                                    },
                                                    data: {
                                                        code: user.wechatId,
                                                    },
                                                    complete: function () {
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
                        fail: function () {
                            var user = {
                                account: 'noregistered',
                                uid: 1,
                                wechatId: '',
                                session: session,
                                location: resLocation,
                                nickName: 'anonymous',
                                isAdmin: false
                            }
                            wx.setStorageSync('user', user)

                            app.globalData.askUser = false
                            checkUser(user, fnExec)
                        }
                    })
                },
            })
        },
        fail: function () {
            var user = {
                nickName: 'nouser',
                wechatId: 'undefined',
                account: 'noPermission',
                session: '',
                uid: 1,
                location: {},
                isAdmin: false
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

function checkUser(userData, fnExec = function () { }) {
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
        testSame = false
    } else {
        fields.forEach(e => {
            if (userData[e] !== user[e]) {
                testSame = false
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
    if (dontask == 0 || dontask == null && userData['dontask'] == 1) {
        wx.setStorageSync('askAgain', true)
    }
}

function getUser(fnExec = function () { }) {
    var app = getApp()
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
        if (user.city != '' && (api == null || api == {} || typeof api.id == 'undefined')) {
            var data = {
                object: 'content',
                action: 'getCities',
                fnExec: res => {
                    var test = true
                    res.forEach(element => {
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
        login(function () { })
    }
}

function getHongbao(uid, openId) { }

function createAccount(userData) {
    wx.login({
        success: function (resL) {
            var code = resL.code
            var data = {
                code: code,
                alias: userData.nickName,
                img: userData.avatarUrl
            }
            app.loading()
            app.callApi({
                url: 'user/create/',
                method: 'POST',
                data: data,
                success: function (res) {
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
                fail: function () {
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
    //             success: function (res2) {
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

function getShop(uid, fnExec = function () { }) {
    app.callApi({
        url: 'classified/getShop/?uid=' + uid,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
            }
        }
    })
}

function userGetNbNotification(fnExec = function () { }) {
    getUser(userData => {
        if (userData.account == 'registered') {
            app.callApi({
                url: 'user/getNotificationNB/',
                success: (res) => {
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

function getNotification(fnExec = function () { }) {
    app.callApi({
        url: 'user/getNotification/',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
            app.callApi({
                url: 'user/viewNotification/',
            })
        }
    })
}

function getCOntactClassfied(fnExec = function () { }) {
    app.callApi({
        url: 'user/getCOntactClassfied/',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getMyStuff(fnExec = function () { }) {
    app.callApi({
        url: 'classified/getMyStuff/',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getAmountMoney(fnExec = function () { }) {
    app.callApi({
        url: 'wallet/getAmountAvailable/',
        success: function (res) {
            fnExec(res.data.total)
            app.loading(false)
        }
    })
}

function withdraw(fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'wallet/withdraw/',
        success: function (res) {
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
            fnExec(res.data.total)
        }
    })
}

function search(query, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'user/search/?q=' + query,
        success: function (res) {
            fnExec(res.data.obj)
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function getContent(id, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'user/getContent/?id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function saveGroups(id, groups) {
    app.callApi({
        url: 'user/saveGroups/?id=' + id,
        data: {
            groups
        },
        method: "POST"
    })
}

function save(data, fnExec = function () { }) {
    app.callApi({
        url: 'user/save/',
        method: 'POST',
        data: data,
        success: function (res) {
            app.loading(false)

            if (res.data.success == true) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail: function () {
            app.loading(false)
        }
    })
}

function isMikeFriend(fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'user/isMikeFriend/',
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getArticlesUnread(fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'user/getArticlesUnread/',
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function showMikeModal() {
    var api = wx.getStorageSync('api')
    user = getUser(user => {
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

function isFellowingOfficialAccountPlus(fnExec = () => { }) {
    app.callApi({
        url: 'user/isFellowingOfficialAccountPlus',
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function saveAvatar(wechatId) {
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
                url: app.globalData.urlApi + 'user/uploadImage/?code=' + wechatId + '&api=' + api.api,
                filePath: tempFilePaths[0],
                name: 'file',
                formData: {
                    'code': wechatId,
                },
                data: {
                    code: wechatId,
                },
                complete: function () {
                    that.login(function () {
                        app.refresh()
                    })
                }
            })
        },
        fail: function (res) { },
        complete: function (res) {
            app.loading(false)
        },
    })
}

function deleteProfile() {
    app.callApi({
        url: 'user/deleteProfile',
        success: function (res) {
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

module.exports.getUser = getUser
module.exports.login = login
module.exports.createAccount = createAccount
module.exports.getUnreadNotification = getUnreadNotification
module.exports.getShop = getShop
module.exports.userGetNbNotification = userGetNbNotification
module.exports.getNotification = getNotification
module.exports.getCOntactClassfied = getCOntactClassfied
module.exports.getMyStuff = getMyStuff
module.exports.getAmountMoney = getAmountMoney
module.exports.withdraw = withdraw
module.exports.search = search
module.exports.getContent = getContent
module.exports.saveGroups = saveGroups
module.exports.save = save
module.exports.isMikeFriend = isMikeFriend
module.exports.getArticlesUnread = getArticlesUnread
module.exports.showMikeModal = showMikeModal
module.exports.isFellowingOfficialAccountPlus = isFellowingOfficialAccountPlus
module.exports.saveAvatar = saveAvatar
module.exports.deleteProfile = deleteProfile