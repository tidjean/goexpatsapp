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
                url: 'ticket/prepaid/',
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
                                    success: function () {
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

function save(ticket, fnExec = function () { }) {
    var api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }

    var action = (ticket.id > 0) ? 'edit' : 'add'
    app.callApi({
        url: 'ticket/' + action +'/',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
                if (typeof ticket.image != 'undefined' && typeof ticket.image == 'string' && ticket.image.indexOf(app.globalData.mediasUrl) == -1) {
                    wx.uploadFile({
                    url: app.globalData.urlApi + 'ticket/addPicture/?sid=' + res.data.obj.id + '&api=' + api.api,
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

function get(id, fnExec = () => { }) {

    app.loading()
    console.log(id)
    var url = 'ticket/get/?id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            console.log(res.data.obj)
            fnExec(res.data.obj)
        }
    })
}

function edit(ticket, fnExec = function () { }) {
    var api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }
    app.callApi({
        url: 'ticket/edit/',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            wx.uploadFile({
                url: app.globalData.urlApi + 'ticket/addPicture/?mid=' + res.data.obj.id + '&api=' + api,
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

function refund(tid, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'ticket/refund/?tid=' + tid,
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                })
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function payScannedOwner(id, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'ticket/prePayScannedOwner/?id=' + id,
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
                                url: 'ticket/payScannedOwner/?id=' + id,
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

function payOnwer(id, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'ticket/prePayOwner/?id=' + id,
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
                                url: 'ticket/PayOwner/?id=' + id,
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

function changeOwner(tid, uid, fnExec = function () { }) {
    app.loading()
    app.callApi({
        url: 'ticket/changeOwner/?tid=' + tid + '&uid=' + uid,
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
        url: 'ticket/delMatrice/',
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

function getUserTickets(id, fnExec = () => { }) {
    app.loading()
    var url = 'ticket/getUserTickets/?id=' + id
    app.callApi({
        url: url,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function deleteFn(id, fnExec = () => {}) { 
    var data = {
        object: 'ticket',
        action: 'delete',
        extra: '?id=' + id,
        fnExec
    }
    app.apiCall(data)
}

module.exports.buy = buy
module.exports.save = save
module.exports.refund = refund
module.exports.payOnwer = payOnwer
module.exports.changeOwner = changeOwner
module.exports.get = get
module.exports.edit = edit
module.exports.scan = scan
module.exports.delMatrice = delMatrice
module.exports.getUserTickets = getUserTickets
module.exports.deleteFn = deleteFn
module.exports.payScannedOwner = payScannedOwner