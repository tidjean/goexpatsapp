var app = getApp()

function getModeration(fnExec = function () {}) {
    app.callApi({
        url: 'object=listing&action=getModeration',
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function claim(lid, text) {
    app.loading()
    app.callApi({
        url: 'object=content&action=claim&id=' + lid,
        method: 'POST',
        data: {
            text: text
        },
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                wx.showModal({
                    title: 'Success',
                    content: "Your claim was submitted, thank you.",
                    showCancel: false,
                    confirmText: 'Ok'
                })
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function moderateClaim(claimId, status, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=content&action=moderateClaim&id=' + claimId + "&status=" + status,
        success: function (res) {
            app.loading(false)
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
        }
    })
}

function moderation(id, state, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=listing&action=changeState&id=' + id + '&state=' + state,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok'
                })
            }
        }
    })
}

function search(query, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=content&action=search&q=' + query,
        success: function(res) {
            fnExec(res.data.obj)
        },
        complete: function() {
            app.loading(false)
        },
    })
}

module.exports.getModeration = getModeration
module.exports.claim = claim
module.exports.moderateClaim = moderateClaim
module.exports.moderation = moderation
module.exports.search = search