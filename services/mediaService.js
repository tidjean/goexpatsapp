var app = getApp()
var user = require('user.js')

function deletedMedia(mid, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=media&action=delete&id=' + mid,
        method: 'GET',
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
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
        url: 'object=media&action=approved&id=' + mid,
        method: 'GET',
        success: function (res) {
            if (res.data.success) {
                fnExec()
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function addMedia(lid, rid, type, image, fnExec = function () {}, moderation = 0) {
    //send to the server
    user.getUser(function (userData) {
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + lid + '&review_id=' + rid + '&type=' + type + '&code=' + userData.wechatId + '&moderation=' + moderation,
            filePath: image,
            name: 'file',
            success: function (res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    wx.showModal({
                        title: 'Oops...',
                        content: data.message,
                        confirmText: 'Ok',
                        showCancel: false
                    })
                }
            }
        })
        fnExec(upload1)
    })
}


function addMediaTmp(lid, rid, type, image, fnExec = function () {}, moderation = 0) {
    //send to the server
    user.getUser(function (userData) {
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=addTmp&listing_id=' + lid + '&review_id=' + rid + '&type=' + type + '&code=' + userData.wechatId + '&moderation=' + moderation,
            filePath: image,
            name: 'file',
            success: function (res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    wx.showModal({
                        title: 'Oops...',
                        content: data.message,
                        confirmText: 'Ok',
                        showCancel: false
                    })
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

function queueAddImage(lid, rid, type, images, i, fnExec = function () {}, moderation = 0) {
    if (i == 0) {
        app.loading()
    }
    if (i < images.length) {
        addMedia(lid, rid, type, images[i], q => {
            q.onProgressUpdate(res => {
                if (res.progress == 100) {
                    var j = i + 1
                    wx.showToast({
                        title: j + '/' + images.length + ' ' + '100%',
                        icon: 'loading',
                        duration: 5000,
                        mask: true
                    })
                    queueAddImage(lid, rid, type, images, j, fnExec, moderation)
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
        }, moderation)
    } else {
        setTimeout(() => {
            wx.hideToast()
            fnExec()
        }, 750);
    }
}
module.exports.deletedMedia = deletedMedia
module.exports.approvedMedia = approvedMedia
module.exports.addMedia = addMedia
module.exports.addMediaTmp = addMediaTmp
module.exports.queueAddImage = queueAddImage