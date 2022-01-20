var app = getApp()
var user = require('./user.js')

function getPlace(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=get&id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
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
                app.modalError(res.data.message)
            }
        }
    })
}

function getMarkers(dataMarker, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getMarkers',
        data: dataMarker,
        method: 'POST',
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
module.exports.getPlace = getPlace
module.exports.getReviews = getReviews
module.exports.getTags = getTags
module.exports.getAddressFromGeo = getAddressFromGeo
module.exports.add = add
module.exports.edit = edit
module.exports.getMarkers = getMarkers