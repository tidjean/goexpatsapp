var app = getApp()

function save(data, fnExec = () => {}) {
    app.loading()
    var api = wx.getStorageSync('api')

    app.callApi({
        url: 'object=promo&action=save',
        method: "POST",
        data,
        success: function (res) {
            if (typeof data.image != 'undefined' && typeof data.image == 'string' && data.image.indexOf(app.globalData.urlApi) == -1) {
                wx.uploadFile({
                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=promo&action=addPicture&id=' + res.data.obj + '&api=' + api.api,
                    filePath: data.image,
                    name: 'file',
                    success: function (resP) {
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
                    app.modalError(resP.data.message)
                } else {
                    fnExec(res.data.obj)
                }
            }
        }
    })
}

function get(id, fnExec = () => {}) {
    app.loading()
    var url = 'object=promo&action=get&id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function del(id, fnExec = () => {}) {
    app.loading()
    var url = 'object=promo&action=delete&id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function moderation(id, fnExec = () => {}) {
    app.loading()
    var url = 'object=promo&action=moderation&id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getRoles(fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'getRoles',
        fnExec
    }
    app.apiCall(data)
}

function getAll(fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'getAll',
        fnExec
    }
    app.apiCall(data)
}

function getAllHistory(fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'getAllHistory',
        fnExec
    }
    app.apiCall(data)
}

function getQrcode(id, fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'getQrcode',
        extra: '&id=' + id,
        fnExec
    }
    app.apiCall(data)
}

function getMembershipCard(fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'getMembershipCard',
        fnExec
    }
    app.apiCall(data)
}

function prepaidMembership(id, fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'prepaidMembership',
        extra: '&id=' + id,
        fnExec
    }
    app.apiCall(data)
}

function scan() {
    wx.scanCode({
        onlyFromCamera: true,
        success: function (res) {
            if (typeof res.path == 'undefined') {
                app.modalError('TICKET_SCAN_GOEXPAT_CODE')
            } else {
                if (res.path.indexOf('&api=') !== -1) {
                    var pos = res.path.indexOf('&api=')
                    var api = res.path.substring(pos + 5)
                    app.changeAPI(api, '/' + res.path)
                } else {
                    app.navigate2({
                        url: '/' + res.path,
                    })
                }
            }
        }
    })
}


function payOnwer(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=promo&action=prePayOwner&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                app.showModal({
                    cancelText: "MODAL_CANCEL",
                    confirmText: "MODAL_OK",
                    content: 'TICKET_YOU_PAY_OWNER',
                    showCancel: true,
                    title: 'Pay the owner',
                    success: (r) => {
                        console.log(r)
                        if (r.confirm) {
                            app.callApi({
                                url: 'object=promo&action=PayOwner&id=' + id,
                                success: function (res) {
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
                                            success: function () {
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
                    [res.data.price]
                ])
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success: function () {
                        app.navigate2({
                            url: '/subpackage/promo/promos',
                        })
                    },
                })
            }
        }
    })
}

function refund(transaction, fnExec = () => {}) {
    var data = {
        object: 'promo',
        action: 'refund',
        data: {
            transaction
        },
        fnExec
    }
    app.apiCall(data)
}


function changeOwner(id, uid, fnExec = function () {}) {
    app.loading()

    var dataPost = {
        id,
        uid
    }

    var data = {
        object: 'promo',
        action: 'changeOwner',
        data: dataPost,
        fnExec
    }
    app.apiCall(data)
}

module.exports.save = save
module.exports.del = del
module.exports.moderation = moderation
module.exports.get = get
module.exports.getAll = getAll
module.exports.getAllHistory = getAllHistory
module.exports.getRoles = getRoles
module.exports.getQrcode = getQrcode
module.exports.getMembershipCard = getMembershipCard
module.exports.prepaidMembership = prepaidMembership
module.exports.scan = scan
module.exports.payOnwer = payOnwer
module.exports.refund = refund
module.exports.changeOwner = changeOwner