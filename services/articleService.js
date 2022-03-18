var app = getApp()

var listingService = require('./listingService.js')

var objs = Object.getOwnPropertyNames(listingService)
for (var i in objs) {
    if (typeof listingService[objs[i]] == 'function') {
        module.exports[objs[i]] = listingService[objs[i]]
    }
}

function getReference(url, fnExec = () => {}) {
    app.loading()
    app.callApi({
        url: 'object=article&action=getReference',
        data: {
            url
        },
        method: 'POST',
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

function add(data, fnExec = ()=>{}){
    app.loading()
    var url = 'object=article&action=add'
    if (typeof data.id != 'undefined'){
        url = 'object=article&action=edit'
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

function generateQrcode(id, fnExec = () => {}){
    app.loading()
    app.callApi({
        url: 'object=article&action=generateQrcode&id=' + id,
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

function getMainTags(fnExec = ()=>{}){
    app.loading()
    app.callApi({
        url: 'object=article&action=getMainTags',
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

function getAllTags(fnExec = () => {}){
    app.loading()
    app.callApi({
        url: 'object=tag&action=getAll',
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
function createTag(tag, fnExec = () => {}){
    app.loading()
    app.callApi({
        url: 'object=tag&action=createTag',
        method: 'POST',
        data:{tag},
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

module.exports.getReference = getReference
module.exports.add = add
module.exports.getMainTags = getMainTags
module.exports.getAllTags = getAllTags
module.exports.createTag = createTag
module.exports.generateQrcode = generateQrcode