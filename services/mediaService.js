var app = getApp()

function deletedMedia(mid, fnExec = function() {}){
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

function approvedMedia(mid, fnExec = function() {}){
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

module.exports.deletedMedia = deletedMedia
module.exports.approvedMedia = approvedMedia
