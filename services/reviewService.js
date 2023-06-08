var app = getApp()

function postReview(data, fnExec = function () {}) {
    var app = getApp()

    app.loading()

    if (typeof data.rid && data.rid > 0) {
        var url = 'review/edit/';
        data.id = data.rid
    } else {
        var url = 'review/add/';
    }
    app.callApi({
        url: url,
        data,
        method: 'POST',
        success: function (res) {
            var returnData = res.data.obj;

            if (res.data.success) {

                //upload the images if there is some
                var medias = wx.getStorageSync('medias')
                wx.removeStorageSync('medias')

                if (medias.length) {
                    var mediaService = require('./mediaService.js')
                    mediaService.queueAddMedia(returnData.return.id, returnData.id, 'listing', medias, 0, () => {
                        app.loading(false)
                        fnExec(res.data.obj)
                    })
                } else {
                    app.loading(false)
                    fnExec(returnData.id)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        },
    })
}

function getReview(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'review/get/?id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function getReviewListing(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'content/getbyId/?id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function reply(id, reply, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'review/reply/?id=' + id,
        method: 'POST',
        data: {
            text: reply
        },
        success: function (res) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj.id)
            }
            app.loading(false)
        }
    })
}

function deleteReply(id, rid) {
    app.callApi({
        url: 'review/deleteReply/?id=' + id + '&rid=' + rid,
        success: function (res) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            }
        }
    })
}

function moderationReply(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'review/moderationReply/?status=1&id=' + id,
        success: function (res) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec()
            }
        }
    })
}

function vote(id, status, fnExec = ()=>{}) {
    app.callApi({
        url: 'review/vote&status=' + status + '/?id=' + id,
        success: function (res) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            }
            fnExec(res.data.success)
        }
    })
}

function getReviewAI(review, id, fnExec = () => {}) {
    const data = {
        text: review,
        id
    } 
    app.callApi({
        url: 'review/getReviewAI/',
        method: 'POST',
        data,
        success: function (res) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj)
            }
        }
    })
}

module.exports.vote = vote
module.exports.getReview = getReview
module.exports.postReview = postReview
module.exports.getReviewListing = getReviewListing
module.exports.reply = reply
module.exports.deleteReply = deleteReply
module.exports.moderationReply = moderationReply
module.exports.getReviewAI = getReviewAI