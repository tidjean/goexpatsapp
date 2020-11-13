var listingService = require('./listingService.js')
var app = getApp()

function claim(lid) {
    listingService.claim(lid)
}

function add(fnExec = function () {}) {
    app.loading()
    //send the request
    var url = 'object=event&action=add';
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
                        fnExec(res.data)
                    })
                } else {
                    app.loading(false)
                    fnExec(res.data)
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
    var url = 'object=event&action=edit';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success: function (res) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data)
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

module.exports.claim = claim
module.exports.add = add
module.exports.edit = edit