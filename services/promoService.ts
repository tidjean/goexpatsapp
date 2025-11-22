function save(data: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    var api = wx.getStorageSync('api')

    app.callApi({
        url: 'promo',
        method: "POST",
        data,
        success(res: resGoexpatsApi) {
            //test if res.data is an object
            if (typeof res.data != 'object') {
                app.loading(false)
                app.modalError('API_ERROR')
            } else if (typeof data.image != 'undefined' && typeof data.image == 'string' && data.image.indexOf(app.globalData.mediasUrl) == -1) {
                wx.uploadFile({
                    url: app.globalData.urlApi + 'promo/addPicture/?id=' + res.data.obj + '&api=' + api.api,
                    filePath: data.image,
                    name: 'file',
                    success(resP: any) {
                        app.loading(false)
                        var data = JSON.parse(resP.data)
                        if (data.success == false) {
                            app.modalError(resP.data.message)
                        } else {
                            fnExec(res.data.obj)
                        }
                    },
                })
            } else {
                app.loading(false)
                if (res.data.success == false) {
                    app.modalError(res.data.message)
                } else {
                    fnExec(res.data.obj)
                }
            }
        },
        fail(res: any) {
            app.loading(false)
            app.modalError(res.data.message)
        }
    })
}

function get(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    var url = 'promo/' + id
    app.callApi({
        url: url,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function del(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'promo/' + id,
        method: "DELETE",
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function moderation(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    var url = 'promo/moderation/?id=' + id
    app.callApi({
        url: url,
        method: "PUT",
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getRoles(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'getRoles',
        fnExec
    }
    app.apiCall(data)
}

function getAll(page: number, fnExec = (_r: any, _p: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'all',
        extra: '?page=' + page,
        fnExec
    }
    app.apiCall(data)
}

function getAllHistory(page: number, fnExec = (_r: any, _p: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'getAllHistory',
        extra: '?page=' + page,
        fnExec
    }
    app.apiCall(data)
}

function getQrcode(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'getQrcode',
        id: id,
        fnExec
    }
    app.apiCall(data)
}

function getAddUserQRCode(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'getAddUserQRCode',
        id: id,
        fnExec
    }
    app.apiCall(data)
}

function getMembershipCard(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'getMembershipCard',
        fnExec
    }
    app.apiCall(data)
}

function prepaidMembership(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'prepaidMembership',
        id: id,
        fnExec
    }
    app.apiCall(data)
}

function scan() {
    let app = getApp<IAppOption>()
    wx.scanCode({
        onlyFromCamera: true,
        success(res: WechatMiniprogram.ScanCodeSuccessCallbackResult) {
            if (typeof res.path == 'undefined') {
                app.modalError('TICKET_SCAN_GOEXPAT_CODE')
            } else {
                if (res.path.indexOf('&api=') !== -1) {
                    var pos = res.path.indexOf('&api=')
                    var api = res.path.substring(pos + 5)
                    wx.setStorageSync('redirection', '/' + res.path);
                    app.changeAPI(api)
                } else {
                    app.navigate2({
                        url: '/' + res.path,
                    })
                }
            }
        }
    })
}


function payOnwer(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'promo/prePayOwner/?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.showModal({
                    cancelText: "MODAL_CANCEL",
                    confirmText: "MODAL_OK",
                    content: 'TICKET_YOU_PAY_OWNER',
                    showCancel: true,
                    title: 'Pay the owner',
                    success: (r) => {
                        if (r.confirm) {
                            app.callApi({
                                url: 'promo/PayOwner/?id=' + id,
                                success(res: resGoexpatsApi) {
                                    app.loading(false)
                                    if (res.data.success) {
                                        app.ln("MODAL_SUCCESS", str => {
                                            wx.showToast({
                                                title: str,
                                                icon: 'success',
                                                duration: 2000
                                            })
                                        })
                                        fnExec()
                                    } else {
                                        app.showModal({
                                            title: "MODAL_ERROR",
                                            content: res.data.message,
                                            showCancel: false,
                                            confirmText: "MODAL_OK",
                                            success() {
                                                fnExec()
                                            },
                                        })
                                    }
                                }
                            })
                        }
                    }
                }, [
                    [],
                    [res.data.obj.price]
                ])
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/promo/promos',
                        })
                    },
                })
            }
        }
    })
}

function refund(transaction: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'promo',
        action: 'refund',
        method: "POST",
        data: {
            transaction
        },
        fnExec
    }
    app.apiCall(data)
}


function changeOwner(id: number, uid: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()

    var dataPost = {
        id,
        uid
    }

    var data = {
        object: 'promo',
        action: 'changeOwner',
        data: dataPost,
        method: "PUT",
        fnExec
    }
    app.apiCall(data)
}

export { save, del, moderation, get, getAll, getAllHistory, getRoles, getQrcode, getAddUserQRCode, getMembershipCard, prepaidMembership, scan, payOnwer, refund, changeOwner }