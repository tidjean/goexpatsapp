var app = getApp()
var user = require('user.js')

function getClassified(id, fnExec = function () {}) {
    var that = this
    app.callApi({
        url: 'object=classified&action=get&id=' + id,
        success: function (res) {
            if (res.data.success) {
                res.data.obj.id = id
                fnExec(res.data.obj)
                app.loading(false)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok',
                    success: function (res) {
                        wx.redirectTo({
                            url: '../index/index',
                        })
                    },
                })
            }
        }
    })
}

function getCategories(fnExec = function () {}) {
    app.loading()
    var categoriesSell = wx.getStorageSync('categoriesSell') || []
    if (categoriesSell.length == 0) {
        app.callApi({
            url: 'object=classified&action=getCategories',
            success: function (res) {
                app.loading(false)
                wx.setStorageSync('categoriesSell', res.data.obj)
                fnExec(res.data.obj)
            }
        })
    } else {
        app.loading(false)
        fnExec(categoriesSell)
    }
}

function getCharities(fnExec = function () {}) {
    app.loading()
    var charities = wx.getStorageSync('charities') || []
    if (charities.length == 0) {
        app.callApi({
            url: 'object=classified&action=getCharities',
            success: function (res) {
                app.loading(false)
                wx.setStorageSync('charities', res.data.obj)
                fnExec(res.data.obj)
            }
        })
    } else {
        app.loading(false)
        fnExec(charities)
    }
}

function buy(id, fnRet = function () {}) {
    app.loading()

    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            var data = {}

            app.callApi({
                url: 'object=classified&action=prepaid&id=' + id,
                data: data,
                header: {},
                method: 'POST',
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

                                wx.showModal({
                                    title: 'Transaction succeed',
                                    content: 'Thank you for your purchase your correspondant will soon be notified.',
                                    showCancel: false,
                                    confirmText: "Ok",
                                    success: function (res2) {
                                        wx.requestSubscribeMessage({
                                            tmplIds: [
                                                app.globalData.subscription['message'],
                                            ],
                                            complete: function () {
                                                app.refresh()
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
                fail: function (res) {
                    wx.hideLoading()
                    wx.hideNavigationBarLoading()
                },
            })
        }
    })
}

function sold(id, fnExec) {
    app.loading()
    app.callApi({
        url: 'object=classified&action=sold&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function getMyItemToSwap(fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=classified&action=getObjectSwap',
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function getItemToSwap(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=classified&action=getSwap&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function setSwapAction(id, toId, action, fnExec = function () {}) {
    // app.loading()
    app.callApi({
        url: 'object=classified&action=swapAction&from_id=' + id + '&to_id=' + toId + '&status=' + action,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function changeSwapActionStatus(id, status, fnExec = function () {}) {
    // app.loading()
    app.callApi({
        url: 'object=classified&action=changeSwapActionStatus&id=' + id + '&status=' + status,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function getClassifiedType(fnExec = function () {}) {
    var types = wx.getStorageSync('classifiedTypes') || []
    if (types.length == 0) {
        app.callApi({
            url: 'object=classified&action=getMainTagsAPI',
            success: function (res) {
                wx.setStorageSync('classifiedTypes', res.data.obj)
                app.loading(false)
                fnExec(res.data.obj)
            },
        })
    } else {
        app.loading(false)
        fnExec(types)
    }
}

function validateCharity(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=validateCharitySell&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success){
                fnExec(res.data)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        },
    })
}
function cancelCharity(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=cancelCharitySell&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success){
                fnExec(res.data)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        },
    })
}

module.exports.getClassified = getClassified
module.exports.getCategories = getCategories
module.exports.getCharities = getCharities
module.exports.buy = buy
module.exports.sold = sold
module.exports.getMyItemToSwap = getMyItemToSwap
module.exports.getItemToSwap = getItemToSwap
module.exports.setSwapAction = setSwapAction
module.exports.changeSwapActionStatus = changeSwapActionStatus
module.exports.getClassifiedType = getClassifiedType
module.exports.validateCharity = validateCharity
module.exports.cancelCharity = cancelCharity