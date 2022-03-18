var app = getApp()
var listingService = require('./listingService.js')

var objs = Object.getOwnPropertyNames(listingService)
for (var i in objs) {
    if (typeof listingService[objs[i]] == 'function') {
        module.exports[objs[i]] = listingService[objs[i]]
    }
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
                    var mediaService = require('./mediaService.js')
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

module.exports.add = add
module.exports.edit = edit