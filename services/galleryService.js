var app = getApp()
var userService = require('./user.js')

function getMaxnb_views(fnExec = function () {}) {
    app.callApi({
        url: 'gallery/getMaxnb_views/',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj.max)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function add(a, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'gallery/add/',
        method: "POST",
        data: a,
        success(res) {
            app.loading(false)
            fnExec(res.obj)
        }
    })
}

function previewFile(media, fnExec = function () {}) {
    var api = wx.getStorageSync('api')
    app.loading()
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/previewFile/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: media, //文件临时路径
            name: 'file',
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success: function (res) {
                app.loading(false)
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
    })
}

function initAdd(a, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'gallery/add/',
        data: a,
        method: 'POST',
        success: (result) => {
            app.loading(false)
            fnExec(result.data.obj)
        },
    })
}

function edit(a, fnExec = function () {}) {
    app.loading()

    app.callApi({
        url: 'gallery/edit/',
        data: a,
        method: 'POST',
        success: (result) => {
            app.loading(false)
            fnExec(result)
        },
    })
}

function buy(pid, fnExec = function () {}) {
    app.loading()
    userService.getUser(user => {
        if (user.isAdmin) {
            app.showModal({
                cancelText: 'MODAL_NO',
                confirmText: 'MODAL_YES',
                content: 'MARKETING_ADMIN_PAY_OR_NOT',
                showCancel: true,
                title: 'MARKETING_ADMIN_PAY_OR_NOT_TITLE',
                success: (result) => {
                    if (result.confirm) {
                        payPeriod(pid, false, fnExec)
                    } else {
                        payPeriod(pid, true, fnExec)
                    }
                },
                complete: console.log
            })
        } else {
            payPeriod(pid, false, fnExec)
        }
    })
}

function payPeriod(pid, noPay, fnExec) {
    var url = 'gallery/prepaid/?pid=' + pid

    if (noPay) {
        url += '&payed=1'
    }
    app.callApi({
        url,
        success: function (resPrepaid) {
            app.loading(false)

            if (noPay) {
                wx.requestSubscribeMessage({
                    tmplIds: [
                        app.globalData.subscription['message'],
                    ],
                    complete: function () {
                        fnExec()
                    }
                })
            } else {
                if (resPrepaid.data.success) {
                    wx.requestPayment({
                        timeStamp: resPrepaid.data.obj.timeStamp,
                        nonceStr: resPrepaid.data.obj.nonceStr,
                        package: resPrepaid.data.obj.package,
                        signType: 'MD5',
                        paySign: resPrepaid.data.obj.paySign,
                        success: function (resPayed) {
                            app.showModal({
                                title: "MODAL_TRANSACTION_SUCCEED",
                                content: 'MODAL_BANNER_WILL_MODERATE',
                                showCancel: false,
                                confirmText: "MODAL_OK",
                                success: function () {
                                    wx.requestSubscribeMessage({
                                        tmplIds: [
                                            app.globalData.subscription['message'],
                                        ],
                                        complete: function () {
                                            fnExec(resPayed)
                                        }
                                    })
                                }
                            })
                        },
                    })
                } else {
                    app.loading(false)
                    app.modalError(resPrepaid.data.message)
                }
            }
        },
        fail: function () {
            app.loading(false)
        },
    })
}

function getBanners(fnExec = function () {}) {
    app.callApi({
        url: 'gallery/getBanners/',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function getAdminBanners(fnExec = function () {}) {
    app.callApi({
        url: 'gallery/getAdminBanners/',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function getBanner(id, fnExec = function () {}) {
    app.callApi({
        url: 'gallery/getBanner/?id=' + id,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function getDisponibilities(start, end, fnExec = function () {}) {
    app.callApi({
        url: 'gallery/getDisponibilities/?start=' + start + '&end=' + end,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function editBanner(a, fnExec = function () {}) {
    var api = wx.getStorageSync('api')
    app.loading()
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/editMedia/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: a.media, //文件临时路径
            name: 'file',
            formData: a,
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success: function (res) {
                app.loading(false)
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
    })
}

function moderate(id, status, fnExec = function () {}) {
    app.callApi({
        url: 'gallery/moderate/?id=' + id + '&status=' + status,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function editPeriod(pid, start, end, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'gallery/editPeriod/?id=' + pid,
        method: "POST",
        data: {
            start,
            end
        },
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function renew(pid, packageBanner, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'gallery/renew/?id=' + pid,
        method: 'POST',
        data: {
            package: packageBanner
        },
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function refund(pid, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'gallery/refund/?id=' + pid,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function deleteBanner(id, fnExec = function () {}) {
    app.callApi({
        url: 'gallery/delete/?id=' + id,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function changeCities(id, cities, fnExec = function () {}) {
    app.callApi({
        url: 'gallery/changeCities/?id=' + id,
        method: 'POST',
        data: {
            cities
        },
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}
module.exports.getMaxnb_views = getMaxnb_views
module.exports.add = add
module.exports.buy = buy
module.exports.getBanners = getBanners
module.exports.getAdminBanners = getAdminBanners
module.exports.getBanner = getBanner
module.exports.getDisponibilities = getDisponibilities
module.exports.editBanner = editBanner
module.exports.edit = edit
module.exports.moderate = moderate
module.exports.delete = deleteBanner
module.exports.initAdd = initAdd
module.exports.editPeriod = editPeriod
module.exports.renew = renew
module.exports.refund = refund
module.exports.previewFile = previewFile
module.exports.changeCities = changeCities