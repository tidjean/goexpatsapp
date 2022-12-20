var app = getApp()
var user = require('../services/user.js')

function get(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'listing/get/?id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getModeration(fnExec = function () {}) {
    app.callApi({
        url: 'listing/getModeration/',
        success: function (res) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function claim(lid, text) {
    app.loading()
    user.getUser(userData => {
        if (userData.account != 'registered') {
            app.modalError('CLAIM_NEED_LOGIN')
        }
        app.callApi({
            url: 'content/claim/?id=' + lid,
            method: 'POST',
            data: {
                text: text
            },
            success: function (res) {
                app.loading(false)

                if (res.data.success) {
                    var tmplIds = [
                        app.globalData.subscription['accept'],
                        app.globalData.subscription['reject'],
                    ]
                    wx.requestSubscribeMessage({
                        tmplIds,
                        complete: function () {
                            if (res.data.success) {
                                app.showModal({
                                    title: 'MODAL_SUCCESS',
                                    content: "MODAL_CLAIM_SUBMITTED",
                                    showCancel: false,
                                    confirmText: "MODAL_OK"
                                })
                            } else {
                                app.modalError(res.data.message)
                            }
                        }
                    })
                } else {
                    app.modalError(res.data.message)
                }
            }
        })
    })
}

function moderateClaim(claimId, status, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'content/moderateClaim/?id=' + claimId + "&status=" + status,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec()
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function moderation(id, state, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'listing/changeState/?id=' + id + '&state=' + state,
        success: function (res) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function search(query, fnExec = function () {}) {
    // app.loading()
    app.callApi({
        url: 'content/search/?q=' + query,
        success: function (res) {
            fnExec(res.data.obj)
        },
        complete: function () {
            // app.loading(false)
        },
    })
}

function getStats(id, fnExec = () => {}) {
    app.callApi({
        url: 'listing/getStats/?id=' + id,
        success: function (res) {
            fnExec(res.data.obj)
        }
    })
}

function publish(id, fnExec = () => {}) {
    app.loading()
    app.callApi({
        url: 'listing/publish/?id=' + id,
        success: function (res) {
            fnExec(res.data.obj)
        },
        complete: function () {
            app.loading(false)
        },
    })
}

function getReviews(id, fnExec = function () {}) {
    app.callApi({
        url: 'listing/getReviews/?id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}


function getReference(url, fnExec = () => {}) {
    app.loading()
    app.callApi({
        url: 'listing/getReference/',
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

module.exports.get = get
module.exports.getModeration = getModeration
module.exports.claim = claim
module.exports.moderateClaim = moderateClaim
module.exports.moderation = moderation
module.exports.search = search
module.exports.getStats = getStats
module.exports.publish = publish
module.exports.getReviews = getReviews
module.exports.getReference = getReference