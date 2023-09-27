var app = getApp()

var listingService = require('./listingService.js')

var objs = Object.getOwnPropertyNames(listingService)
for (var i in objs) {
    if (typeof listingService[objs[i]] == 'function') {
        module.exports[objs[i]] = listingService[objs[i]]
    }
}

function add(data, fnExec = () => { }) {
    app.loading()
    var url = 'article/add/'
    if (typeof data.id != 'undefined') {
        url = 'article/edit/'
    }
    app.callApi({
        url,
        data: data,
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

function generateQrcode(id, fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'article/generateQrcode/?id=' + id,
        success: function (res) {
            app.loading(false)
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

function getMainTags(fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'article/getMainTags/',
        success: function (res) {
            app.loading(false)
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

function getAllTags(fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'tag/getAll/',
        success: function (res) {
            app.loading(false)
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

function createTag(tag, fnExec = () => { }) {
    app.loading()
    app.callApi({
        url: 'tag/createTag/',
        method: 'POST',
        data: {
            tag
        },
        success: function (res) {
            app.loading(false)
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

function refresh(id, fnExec = function () { }) {
    var data = {
        object: 'article',
        action: 'refresh',
        extra: '?id=' + id,
        fnExec
    }
    app.apiCall(data)
}

function addReadmoreLog(lid, fnExec = () => { }) {
    var data = {
        object: 'article',
        method: "POST",
        action: 'addReadmoreLog',
        data: {
            lid
        },
        fnExec
    }
    app.apiCall(data)
}

module.exports.add = add
module.exports.getMainTags = getMainTags
module.exports.getAllTags = getAllTags
module.exports.createTag = createTag
module.exports.generateQrcode = generateQrcode
module.exports.refresh = refresh
module.exports.addReadmoreLog = addReadmoreLog