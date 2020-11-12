var app = getApp()
var user = require('user.js')

function getPlace(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=get&id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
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

function getReviews(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getReviews&id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function getTags(fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getAllTags',
        success: function (res) {
            fnExec(res.data.obj)
        }
    })
}

function getAddressFromGeo(location, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getAddress&lat=' + location.latitude + '&long=' + location.longitude,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function add(fnExec = function () {}) {
    app.loading()
    //send the request
    var url = 'object=place&action=add';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success: function (res) {
            if (res.data.success) {
                //upload the images if there is some
                var images = wx.getStorageSync('images')
                wx.removeStorageSync('images')

                if (images.length) {
                    var mediaService = require('mediaService.js')
                    mediaService.queueAddImage(res.data.obj.id, 0, 'listing', images, 0, () => {
                        app.loading(false)
                        fnExec()
                    })
                } else {
                    app.loading(false)
                    fnExec()
                }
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


function edit(fnExec = function () {}) {
    app.loading()
    //send the request
    var url = 'object=place&action=edit';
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
module.exports.getPlace = getPlace
module.exports.getReviews = getReviews
module.exports.getTags = getTags
module.exports.getAddressFromGeo = getAddressFromGeo
module.exports.add = add
module.exports.edit = edit