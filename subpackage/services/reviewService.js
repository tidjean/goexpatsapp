var app = getApp()

function postReview(data, fnExec = function () {}) {
    var app = getApp()
    var user = require('../../services/user.js')

    app.loading()

    if (typeof data.rid && data.rid > 0) {
        var url = 'object=review&action=edit';
        data.id = data.rid
    } else {
        var url = 'object=review&action=add';
    }
    user.getUser(function (userData) {
        app.callApi({
            url: url,
            data,
            method: 'POST',
            success: function (res) {
                var returnData = res.data.obj;

                if (res.data.success) {

                    //upload the images if there is some
                    var images = wx.getStorageSync('medias')
                    wx.removeStorageSync('medias')

                    if (images.length) {
                        var uploadTask = [];
                        var countUpFinished = 0
                        var totalCount = images.length
                        for (var i = 0; i < images.length; i++) {

                            //send to the server
                            uploadTask[i] = wx.uploadFile({
                                url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + returnData.return.id + '&review_id=' + returnData.id + '&user_id=' + userData.uid + '&type=review&i=' + i + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
                                filePath: images[i],
                                name: 'file',
                                success: function (res) {
                                    app.loading(false)
                                    var data = JSON.parse(res.data)
                                    if (data.success == false) {
                                        app.modalError(data.message)
                                    }
                                    countUpFinished++
                                    if (countUpFinished == totalCount) {
                                        fnExec(returnData.id)
                                    }
                                }
                            })
                        }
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
    })
}

function getReview(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=review&action=get&id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function getReviewListing(id, fnExec = function () {}) {
    app.loading()
    app.callApi({
        url: 'object=content&action=getbyId&id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

module.exports.getReview = getReview
module.exports.postReview = postReview
module.exports.getReviewListing = getReviewListing