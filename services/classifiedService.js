var app = getApp()

var listingService = require('./listingService.js')
var objs = Object.getOwnPropertyNames(listingService)
for (var i in objs) {
    if (typeof listingService[objs[i]] == 'function') {
        module.exports[objs[i]] = listingService[objs[i]]
    }
}

function getClassified(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=get&id=' + id,
        success: function (res) {
            if (res.data.success) {
                res.data.obj.id = id
                fnExec(res.data.obj)
                app.loading(false)
            } else {
                app.loading(false)
                app.modalError(resPrepaid.data.message, true)
            }
        }
    })
}

function getCategories(fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=classified&action=getCategories',
        success: function (res) {
            app.loading(false)
            wx.setStorageSync('categoriesSell', res.data.obj)
            fnExec(res.data.obj)
        }
    })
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
                        app.showModal({
                            title: 'MODAL_TRANSACTION_SUCCEED',
                            content: 'CLASSIFIED_THANK_YOU_PURCHASE',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success: function () {
                                wx.requestSubscribeMessage({
                                    tmplIds: [
                                        app.globalData.subscription['message'],
                                    ],
                                    complete: function () {
                                        fnRet(resPayed)
                                    }
                                })
                            }
                        })
                    },
                    fail: function (res) {},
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

function sendSold(id, fnExec) {
    app.loading()
    app.callApi({
        url: 'object=classified&action=sold&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function sold(id, charity, fnExec) {

    if (charity) {
        app.showModal({
            title: 'MODAL_CHARITY',
            content: 'MODAL_CONGRATULATION_CHARITY_SALE',
            confirmText: "MODAL_OK",
            showCancel: false,
            success: () => {
                buy(id, r => {

                })
            }
        })
    } else {
        sendSold(id, fnExec)
    }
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
                app.modalError(res.data.message)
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
                app.modalError(res.data.message)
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
                app.modalError(res.data.message)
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
                app.modalError(res.data.message)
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
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
    })
}

function cancelCharity(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=classified&action=cancelCharitySell&id=' + id,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
    })
}


function add(fnExec = function () {}) {
    app.loading()
    //send the request
    var url = 'object=classified&action=add';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success: function (res) {
            if (res.data.success) {
                //upload the images if there is some
                var medias = wx.getStorageSync('medias')
                wx.removeStorageSync('medias')
                console.log('media', medias)
                if (medias.length) {
                    var mediaService = require('./mediaService.js')
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', medias, 0, () => {
                        app.loading(false)
                        fnExec(res.data.obj)
                    })
                } else {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function edit(fnExec = function () {}) {
    app.loading()
    //send the request
    var url = 'object=classified&action=edit';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec()
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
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
module.exports.add = add
module.exports.edit = edit