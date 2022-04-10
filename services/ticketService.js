var app = getApp()
var user = require('./user.js')

function buy(ticket) {
    app.loading()

    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.loading()
            app.callApi({
                url: 'object=ticket&action=prepaid',
                data: {
                    ticket
                },
                header: {},
                method: 'POST',
                success: function (resPrepaid) {
                    if (resPrepaid.data.success) {
                        app.loading(false)
                        wx.requestPayment({
                            timeStamp: resPrepaid.data.obj.timeStamp,
                            nonceStr: resPrepaid.data.obj.nonceStr,
                            package: resPrepaid.data.obj.package,
                            signType: 'MD5',
                            paySign: resPrepaid.data.obj.paySign,
                            success: function () {
                                app.showModal({
                                    title: 'MODAL_TRANSACTION_SUCCEED',
                                    content: 'TICKET_THANK_PURCHASE_FIND_TICKET_WALLET',
                                    showCancel: false,
                                    confirmText: "MODAL_OK",
                                    success: function (res2) {
                                        app.refresh()
                                    }
                                })
                            }
                        })
                    } else {
                        app.loading(false)
                        app.modalError(resPrepaid.data.message)
                    }
                },
                fail: function () {
                    app.loading(false)
                },
            })
        }
    })
}

function save(ticket, fnExec = function () {}) {
    var api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }

    var action = (ticket.id > 0) ? 'edit' : 'add'
    app.callApi({
        url: 'object=ticket&action=' + action,
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            if (typeof ticket.image != 'undefined' && typeof ticket.image == 'string' && ticket.image.indexOf(app.globalData.urlApi) == -1) {
               console.log(ticket.image)
                wx.uploadFile({
                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=ticket&action=addPicture&sid=' + res.data.obj.id + '&api=' + api.api,
                    filePath: ticket.image,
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

function get(id, matrix = false, fnExec = () => {}) {

    app.loading()
    var url = 'object=ticket&action=get&id=' + id
    if (matrix) {
        url += '&matrix=1'
    }
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function edit(ticket, fnExec = function () {}) {
    var api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }
    app.callApi({
        url: 'object=ticket&action=edit',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            wx.uploadFile({
                url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=ticket&action=addPicture&mid=' + res.data.obj.id + '&api=' + api,
                filePath: ticket.image[0],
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
        }
    })
}

function refound(tid, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=refound&tid=' + tid,
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success: function () {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    }
                })
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function payOnwer(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=prePayOwner&id=' + id,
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
                        if (r.confirm) {
                            app.callApi({
                                url: 'object=ticket&action=PayOwner&id=' + id,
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
                            url: '/subpackage/tickets/tickets',
                        })
                    },
                })
            }
        }
    })
}

function changeOwner(tid, uid, matrix, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=changeOwner&tid=' + tid + '&uid=' + uid + '&matrix=' + matrix,
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success: function () {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    }
                })
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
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

function delMatrice(mid) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=delMatrice',
        method: "POST",
        data: {
            mid
        },
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success: function () {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    }
                })
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function getUserTickets(id, fnExec = () => {}) {
    app.loading()
    var url = 'object=ticket&action=getUserTickets&id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

module.exports.buy = buy
module.exports.save = save
module.exports.refound = refound
module.exports.payOnwer = payOnwer
module.exports.changeOwner = changeOwner
module.exports.get = get
module.exports.edit = edit
module.exports.scan = scan
module.exports.delMatrice = delMatrice
module.exports.getUserTickets = getUserTickets