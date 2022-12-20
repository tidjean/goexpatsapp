var app = getApp()
var user = require('./user.js')

function deletedMedia(mid, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'media/delete/?id=' + mid,
        method: 'GET',
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.modalError(res.data.message)
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function approvedMedia(mid, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'media/approved/?id=' + mid,
        method: 'GET',
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                app.modalError(res.data.message)
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function addMedia(lid, rid, type, image, mediatype, fnExec = function () {}, moderation = 0) {
    //send to the server
    user.getUser(function (userData) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }

        var api = wx.getStorageSync('api')
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + 'media/add/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: image,
            formData: data,
            name: 'file',
            success: function (res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data)
                }
            }
        })
        fnExec(upload1)
    })
}
function addOneMedia(lid, rid, type, image, mediatype, fnExec = function () {}, moderation = 0) {
    //send to the server
    user.getUser(function (userData) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }

        var api = wx.getStorageSync('api')
        wx.uploadFile({
            url: app.globalData.urlApi + 'media/add/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: image,
            formData: data,
            name: 'file',
            success: function (res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data)
                }
            }
        })
    })
}

function addMediaTmp(lid, rid, type, image, mediatype, fnExec = function () {}, moderation = 0) {
    //send to the server
    user.getUser(function (userData) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }
        var api = wx.getStorageSync('api')
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + 'media/addTmp/?code=' + userData.wechatId + '&api=' + api.api,
            formData: data,
            filePath: image,
            name: 'file',
            success: function (res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data.obj)
                }
            }
        })
        upload1.onProgressUpdate(res => {
            if (res.progress != 100) {
                wx.showToast({
                    title: res.progress + '%',
                    icon: 'loading',
                    duration: 5000,
                    mask: true
                })
            }
        })
    })
}

function queueAddMedia(lid, rid, type, images, i, fnExec = function () {}, moderation = 0) {
    if (i == 0) {
        app.loading()
    }
    wx.getSystemInfo({
        success: (result) => {
            var platfom = result.platform

            if (i < images.length) {
                addMedia(lid, rid, type, images[i].src, images[i].type, q => {
                    if (platfom == 'windows') {
                        var j = i + 1
                        queueAddMedia(lid, rid, type, images, j, fnExec, moderation)
                    } else {
                        q.onProgressUpdate(res => {
                            app.loading(false)
                            if (res.progress == 100) {
                                var j = i + 1
                                wx.showToast({
                                    title: j + '/' + images.length + ' ' + '100%',
                                    icon: 'loading',
                                    duration: 5000,
                                    mask: true
                                })
                                queueAddMedia(lid, rid, type, images, j, fnExec, moderation)
                            } else {
                                var c = i + 1
                                wx.showToast({
                                    title: c + '/' + images.length + ' ' + res.progress + '%',
                                    icon: 'loading',
                                    duration: 5000,
                                    mask: true
                                })
                            }
                        })
                    }
                }, moderation)
            } else {
                setTimeout(() => {
                    wx.hideToast()
                    fnExec()
                }, 750);
            }

        },
        fail: (res) => {},
        complete: (res) => {},
    })

}
module.exports.deletedMedia = deletedMedia
module.exports.approvedMedia = approvedMedia
module.exports.addMedia = addMedia
module.exports.addOneMedia = addOneMedia
module.exports.addMediaTmp = addMediaTmp
module.exports.queueAddMedia = queueAddMedia