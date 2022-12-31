var app = getApp()
var listingService = require('./listingService.js')
var userService = require('./user.js')

var objs = Object.getOwnPropertyNames(listingService)
for (var i in objs) {
    if (typeof listingService[objs[i]] == 'function') {
        module.exports[objs[i]] = listingService[objs[i]]
    }
}

function getPlace(id, fnExec = function () {}) {
    app.callApi({
        url: 'place/get/?id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
            }
        }
    })
}

function getTags(fnExec = function () {}) {
    app.callApi({
        url: 'place/getAllTags/',
        success: function (res) {
            fnExec(res.data.obj)
        }
    })
}

function getAddressFromGeo(location, fnExec = function () {}) {
    app.callApi({
        url: 'place/getAddress/?lat=' + location.latitude + '&long=' + location.longitude,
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
    var url = 'place/add/';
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
    var url = 'place/edit/';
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

function getMarkers(dataMarker, fnExec = () => {}) {
    app.callApi({
        url: 'place/getMarkers/',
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

function saveWifi(lid, ssid, password, fnExec = () => {}) {
    var data = {
        object: 'place',
        action: 'saveWifi',
        method: "POST",
        data: {
            lid,
            ssid,
            password
        },
        fnExec
    }
    app.apiCall(data)
}


function vote(lid, mid) {
    app.loading()
    var data = {
        listing_id: lid,
        master_id: mid
    }

    userService.getUser(function (userData) {
        if (userData.account == 'noregistered' || userData.account == 'noPermission') {
            app.showModal({
                title: 'MODAL_NEED_REGISTER',
                content: 'MODAL_CREATE_ACCOUNT_TO_VOTE',
                showCancel: true,
                cancelText: "MODAL_NO",
                confirmText: "MODAL_OK",
                success: function (res) {
                    if (res.confirm) {
                        app.navigate2({
                            url: '/subpackage_admin/account/account',
                        })
                    }
                },
            })
        } else {
            app.callApi({
                url: 'place/vote/',
                data: data,
                method: 'POST',
                success: function (res) {
                    if (res.data.success) {
                        app.showModal({
                            title: 'MODAL_THANK_YOU',
                            content: 'MODAL_THANK_YOU_FOR_YOUR_VOTE',
                            confirmText: 'MODAL_OK',
                            showCancel: false,
                            complete: function () {
                                app.refresh()
                            },
                        })
                    } else {
                        app.modalError(res.data.message)
                    }
                },
                complete: function () {
                    app.loading(false)
                },
            })
        }
    })
}
module.exports.getPlace = getPlace
module.exports.getTags = getTags
module.exports.getAddressFromGeo = getAddressFromGeo
module.exports.add = add
module.exports.edit = edit
module.exports.getMarkers = getMarkers
module.exports.saveWifi = saveWifi
module.exports.vote = vote