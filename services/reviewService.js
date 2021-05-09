var app = getApp()

function setReview(data) {
    app.review = data
}

function getReview() {
    return app.review
}

function postReview(data) {
    var app = getApp()
    var user = require('./user.js')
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
                var page = getCurrentPages()[getCurrentPages().length - 1]
                var returnData = res.data.obj;

                if (res.data.success) {
                    
                    //upload the images if there is some
                    var images = wx.getStorageSync('images')
                    wx.removeStorageSync('images')

                    if (images.length) {
                        var uploadTask = [];
                        var countUpFinished = 0
                        var totalCount = images.length
                        for (var i = 0; i < images.length; i++) {

                            //send to the server
                            uploadTask[i] = wx.uploadFile({
                                url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + returnData.return.id + '&review_id=' + returnData.id + '&user_id=' + userData.uid + '&type=review&i=' + i,
                                filePath: images[i],
                                name: 'file',
                                success: function (res) {
                                    var data = JSON.parse(res.data)
                                    if (data.success == false) {
                                        app.modalError(data.message)
                                    }
                                    countUpFinished++
                                    if (countUpFinished == totalCount) {
                                        app.loading(false)
                                        page.setData({
                                            notification: true
                                        })
                                    }
                                }
                            })
                        }
                    } else {
                        app.loading(false)
                        page.setData({
                            notification: true
                        })
                    }
                } else {
                    app.loading(false)
                    app.modalError(res.data.message)
                }
            },
        })
    })
}

function getReview(id, fnExec = function() {}) {
    app.loading()
    app.callApi({
        url: 'object=review&action=get&id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function getReviewListing(id, fnExec = function (){}) {
    app.loading()
    app.callApi({
        url: 'object=content&action=getbyId&id=' + id,
        success: function (res) {
            app.loading(false)
            fnExec(res)
        }
    })
}

module.exports.setReview = setReview
module.exports.getReview = getReview
module.exports.postReview = postReview
module.exports.getReviewListing = getReviewListing