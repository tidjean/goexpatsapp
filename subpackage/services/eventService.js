var listingService = require('../../services/listingService.js')
var app = getApp()

function claim(lid) {
    listingService.claim(lid)
}

function add(fnExec = function () { }) {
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
                var images = wx.getStorageSync('medias')
                wx.removeStorageSync('medias')

                if (images.length) {
                    var mediaService = require('../../services/mediaService.js')
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', images, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    app.loading(false)
                    fnExec(res.data)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function edit(fnExec = function () { }) {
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
                app.modalError(res.data.message)
            }
        }
    })
}

module.exports.claim = claim
module.exports.add = add
module.exports.edit = edit