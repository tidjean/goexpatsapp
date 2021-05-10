var app = getApp()

function login(fnExec) {
    app.globalData.askUser = true
    var session = ''
    if (app.globalData.session == '') {
        app.globalData.session = makeSession()
    }
    session = app.globalData.session

    wx.login({
        success: function (resL) {
            var code = resL.code
            wx.getLocation({
                altitude: true,
                type: 'gcj02',
                isHighAccuracy: true,
                complete: function (resLocation) {
                    var data = {
                        code: code,
                        location: resLocation
                    }
                    //get info from api
                    wx.request({
                        url: app.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=user&action=get&session=' + session,
                        method: 'POST',
                        data: data,
                        success: function (res2) {
                            var tmp = []
                            tmp = res2.data.obj
                            tmp.location = resLocation
                            tmp.session = session
                            app.user = tmp
                            app.globalData.askUser = false

                            if (tmp.account == 'blacklist') {
                                app.showModal({
                                    confirmText: 'MODAL_OK',
                                    content: 'MODAL_ACCOUNT_BLACLISTED',
                                    showCancel: false,
                                    title: 'MODAL_ERROR',
                                    success: () => {
                                        app.navigate2({
                                            url: '/pages/page/mike',
                                        })
                                    },
                                })
                            }

                            wx.request({
                                url: app.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=user&action=isFellowingOfficialAccount&code=' + app.user.wechatId,
                                success: res => {
                                    console.log('is fellowing', res.data.obj)
                                    if (res.data.obj == false) {
                                        app.showModal({
                                            title: 'MODAL_FELLOW_OFFICIAL_ACCOUNT_TITLE',
                                            content: 'MODAL_FELLOW_OFFICIAL_ACCOUNT_CONTENT',
                                            confirmText: "MODAL_OK",
                                            showCancel: true,
                                            cancelText: "MODAL_NO",
                                            success: e => {
                                                if (e.confirm) {
                                                    app.navigate2({
                                                        url: '/pages/page/iframe?url=https://' + app.globalData.subDomain + '.goexpats.com/fellow-offical-account',
                                                    })
                                                }
                                            }
                                        })
                                    }
                                }
                            })
                            if (typeof fnExec == 'function') {
                                fnExec(app.user)
                            }
                        },
                        fail: function () {
                            app.user = {
                                account: 'noregistered',
                                uid: 1,
                                wechatId: '',
                                session: session,
                                location: resLocation,
                                nickName: usr.userInfo.nickName,
                                isAdmin: false
                            }
                            app.globalData.askUser = false
                            fnExec(app.user)
                        }
                    })
                },
            })
        },
        fail: function () {
            app.user = {
                nickName: 'nouser',
                wechatId: 'undefined',
                account: 'noPermission1',
                session: '',
                uid: 1,
                location: {},
                isAdmin: false
            }
            app.globalData.askUser = false
            fnExec(app.user)

            wx.showToast({
                title: 'finished',
            })
        }
    })
}

function makeSession(length = 16) {
    var text = ""
    var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"

    for (var i = 0; i < length; i++)
        text += possible.charAt(Math.floor(Math.random() * possible.length))

    return text
}

function getUser(fnExec = function () {}) {
    var app = getApp()
    var user = app.user

    if (user == null) {
        if (app.globalData.askUser) {
            setTimeout(function () {
                getUser(fnExec)
            }, 200)
        } else {
            login(fnExec)
        }
        return user
    } else {
        fnExec(app.user)
        return user
    }
}

function getHongbao(uid, openId) {}

function createAccount(userData) {
    // getUser(function (userData) {
    var data = {
        code: userData.code,
        alias: userData.nickName,
        img: userData.avatarUrl
    }
    app.loading()
    app.callApi({
        url: 'object=user&action=create',
        method: 'POST',
        data: data,
        success: function (res) {
            app.loading(false)
            if (res.data.success == true) {
                wx.showToast({
                    title: 'Success!',
                    icon: 'success',
                    duration: 2000,
                    success: function () {
                        app.user = null
                        var page = getCurrentPages()[getCurrentPages().length - 1]
                        var url = '/' + page.route + '?'
                        for (var o in page.options) {
                            url += o + '=' + page.options[o] + '&'
                        }

                        wx.redirectTo({
                            url,
                        })
                    }
                })
            } else {
                app.modalError(res.data.message)
            }
        },
        fail: function () {
            app.loading(false)
        }
    })
    // })
}

function getUnreadNotification() {
    // if (!app.globalData.getNotification) {
    //     getUser(function (userData) {
    //         app.callApi({
    //             url: 'object=user&action=getUnreadNotification',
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
    //                                 complete: (r) => console.log(r)
    //                             })
    //                         },
    //                     })
    //                     closeNotification.then(() => {
    //                         getUnreadNotification()
    //                         console.log('success')
    //                     })
    //                 } else {
    //                     app.globalData.getNotification = false
    //                 }
    //             }
    //         })
    //     })
    // }
}

function getShop(uid, fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=getShop&uid=' + uid,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
            }
        }
    })
}

function userGetNbNotification(fnExec = function () {}) {
    getUser(userData => {
        if (userData.account == 'registered') {
            app.callApi({
                url: 'object=user&action=getNotificationNB',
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

function getNotification(fnExec = function () {}) {
    app.callApi({
        url: 'object=user&action=getNotification',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
            app.callApi({
                url: 'object=user&action=viewNotification',
            })
        }
    })
}

function getCOntactClassfied(fnExec = function () {}) {
    app.callApi({
        url: 'object=user&action=getCOntactClassfied',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getMyStuff(fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=getMyStuff',
        success: function (res) {
            fnExec(res.data.obj)
            app.loading(false)
        }
    })
}

function getAmountMoney(fnExec = function () {}) {
    app.callApi({
        url: 'object=wallet&action=getAmountAvailable',
        success: function (res) {
            fnExec(res.data.total)
            app.loading(false)
        }
    })
}

function withdraw(fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=wallet&action=withdraw',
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


function search(query, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=user&action=search&q=' + query,
        success: function (res) {
            fnExec(res.data.obj)
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function getContent(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=user&action=getContent&id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function saveGroups(id, groups) {
    app.callApi({
        url: 'object=user&action=saveGroups&id=' + id,
        data: {
            groups
        },
        method: "POST"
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