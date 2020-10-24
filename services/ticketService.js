var app = getApp()
var user = require('user.js')

function buy(mid, nb, fnRet) {
    app.loading()

    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            wx.hideLoading()
            wx.hideNavigationBarLoading()

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            function makeid() {
                var text = "";
                var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
                for (var i = 0; i < 32; i++)
                    text += possible.charAt(Math.floor(Math.random() * possible.length))
                return text;
            }

            var data = {
                mid: mid,
                nb: nb
            }

            app.callApi({
                url: 'object=ticket&action=prepaid',
                data: data,
                header: {},
                method: 'POST',
                success: function (resPrepaid) {
                    if (resPrepaid.data.success) {

                        var nonceStr = makeid()
                        wx.hideLoading()
                        wx.hideNavigationBarLoading()
                        wx.requestPayment({
                            timeStamp: resPrepaid.data.obj.timeStamp,
                            nonceStr: resPrepaid.data.obj.nonceStr,
                            package: resPrepaid.data.obj.package,
                            signType: 'MD5',
                            paySign: resPrepaid.data.obj.paySign,
                            success: function (resPayed) {

                                wx.showModal({
                                    title: 'Transaction succeed',
                                    content: 'Thank you for your purchase you will find your ticket in the Wallet.',
                                    showCancel: false,
                                    confirmText: "Ok",
                                    success: function (res2) {
                                        app.refresh()
                                    }
                                })
                            },
                            fail: function (res) {},
                        })
                    } else {
                        app.loading(false)
                        wx.showModal({
                            title: 'Error',
                            content: resPrepaid.data.message,
                            showCancel: false,
                            confirmText: 'Ok'
                        })
                    }
                },
                fail: function (res) {
                    wx.hideLoading()
                    wx.hideNavigationBarLoading()
                },
            })
        }
    })
}

function claim(mid, claimLeft) {
    user.getUser((userData) => {
        if (userData.account != 'registered') {
            app.loading(false)
            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.callApi({
                url: 'object=ticket&action=getClaim',
                success: function (resClaim) {
                    var claims = resClaim.data.obj.nb
                    if (claims <= 0) {
                        wx.showModal({
                            title: 'Too many claims',
                            confirmText: 'Ok',
                            content: 'You alerady have 3 active claims, use one or contact our support to solve this situation.',
                            showCancel: false,
                        })
                    } else {
                        wx.showModal({
                            title: claims + 'claim(s) left',
                            content: 'After claiming this voucher you will have ' + (claims - 1) + ' left to claim.',
                            showCancel: true,
                            cancelText: 'No',
                            confirmText: 'Ok',
                            success: function (res) {
                                if (res.confirm) {
                                    app.loading()
                                    user.getUser(function (userData) {
                                        if (userData.account != 'registered') {
                                            app.loading(false)
                                            wx.showModal({
                                                title: 'Account does not exist',
                                                content: 'Please create an account before make your purchase.',
                                                confirmText: "Ok",
                                                showCancel: false,
                                                success: function (res) {
                                                    if (res.confirm) {
                                                        app.navigate2({
                                                            url: '../account/account'
                                                        })
                                                    }
                                                }
                                            })
                                        } else {
                                            app.callApi({
                                                url: 'object=ticket&action=claim&id=' + mid,
                                                success: function (res) {
                                                    app.loading(false)
                                                    if (res.data.success) {
                                                        app.navigate2({
                                                            url: '/pages/tickets/ticket?id=' + res.data.obj.id,
                                                        })
                                                    } else {
                                                        wx.showModal({
                                                            title: 'Error',
                                                            content: res.data.message,
                                                            showCancel: false,
                                                            confirmText: 'Ok',
                                                            success: function (res) {
                                                                app.navigate2({
                                                                    url: '/pages/tickets/tikets',
                                                                })
                                                            },
                                                            fail: function (res) {},
                                                            complete: function (res) {},
                                                        })
                                                    }
                                                }
                                            })
                                        }
                                    })
                                }
                            },
                            fail: function (res) {},
                            complete: function (res) {},
                        })
                    }
                }
            })
        }
    })
}

function create(ticket, fnExec) {
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }
    app.callApi({
        url: 'object=ticket&action=add',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            wx.uploadFile({
                url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=ticket&action=addPicture&mid=' + res.data.obj.id,
                filePath: ticket.image[0],
                name: 'file',
                success: function (res) {
                    app.loading(false)
                    var data = JSON.parse(res.data)
                    if (data.success == false) {
                        wx.showModal({
                            title: 'Error',
                            content: data.message,
                            confirmText: 'Ok',
                            showCancel: false,
                        })
                    } else {
                        var page = getCurrentPages()[getCurrentPages().length - 1]
                        page.setData({
                            notification: true,
                            redirection: '/pages/tickets/tikets'
                        })
                    }
                },
            })
        }
    })
}

function refound(tid, funExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=refound&tid=' + tid,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                app.navigate2({
                    url: '/pages/tickets/tikets',
                })
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok',
                    success: function (res) {
                        app.navigate2({
                            url: '/pages/tickets/tikets',
                        })
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            }
        }
    })
}

function payOnwer(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=ticket&action=prePayOwner&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                wx.showModal({
                    cancelText: 'Cancel',
                    confirmText: 'Ok',
                    content: 'You will pay ¥' + res.data.price,
                    showCancel: true,
                    title: 'Pay the owner',
                    success: (r) => {
                        if (r.confirm) {
                            app.callApi({
                                url: 'object=ticket&action=PayOwner&id=' + id,
                                success: function (res) {
                                    app.loading(false)
                                    if (res.data.success) {
                                        fnExec()
                                    } else {
                                        wx.showModal({
                                            title: 'Error',
                                            content: res.data.message,
                                            showCancel: false,
                                            confirmText: 'Ok',
                                            success: function () {
                                                fnExec()
                                            },
                                        })
                                    }
                                }
                            })
                        } 
                    }
                })
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok',
                    success: function () {
                        app.navigate2({
                            url: '/pages/tickets/tikets',
                        })
                    },
                })
            }
        }
    })
}
module.exports.buy = buy
module.exports.claim = claim
module.exports.create = create
module.exports.refound = refound
module.exports.payOnwer = payOnwer