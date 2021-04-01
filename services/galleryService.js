var app = getApp()
var userService = require('./user.js')

function getMaxnb_views(fnExec = function () {}) {
    app.callApi({
        url: 'object=gallery&action=getMaxnb_views',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj.max)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function add(a, fnExec = function () {}) {
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=gallery&action=add&code=' + userData.wechatId,
            filePath: a.media, //文件临时路径
            name: 'file',
            formData: a,
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success: function (res) {
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
    })
}

function buy(pid, fnExec = function () {}) {
    app.loading()

    app.callApi({
        url: 'object=gallery&action=prepaid&pid=' + pid,

        success: function (resPrepaid) {
            app.loading(false)

            if (resPrepaid.data.success) {
                wx.requestPayment({
                    timeStamp: resPrepaid.data.obj.timeStamp,
                    nonceStr: resPrepaid.data.obj.nonceStr,
                    package: resPrepaid.data.obj.package,
                    signType: 'MD5',
                    paySign: resPrepaid.data.obj.paySign,
                    success: function (resPayed) {
                        console.log(resPayed)
                        wx.showModal({
                            title: 'Transaction succeed',
                            content: 'You banner will be moderated.',
                            showCancel: false,
                            confirmText: "Ok",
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
        fail: function () {
            app.loading(false)
        },
    })
}

function getBanners(fnExec = function () {}) {
    app.callApi({
        url: 'object=gallery&action=getBanners',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function getAdminBanners(fnExec = function () {}) {
    app.callApi({
        url: 'object=gallery&action=getAdminBanners',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function getBanner(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=gallery&action=getBanner&id=' + id,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function getDisponibilities(start, end, fnExec = function () {}) {
    app.callApi({
        url: 'object=gallery&action=getDisponibilities&start=' + start + '&end=' + end,
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function editBanner(a, fnExec = function () {}) {
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=gallery&action=editMedia&code=' + userData.wechatId,
            filePath: a.media, //文件临时路径
            name: 'file',
            formData: a,
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success: function (res) {
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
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
