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
    user.getUser(function (userData) {
        app.callApi({
            url: 'object=content&action=add',
            data,
            method: 'POST',
            success: function (res) {
                var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_notification-after-post.jpg']
                var page = getCurrentPages()[getCurrentPages().length - 1]
                var returnData = res.data.obj;

                if (res.data.success) {

                    //define retrunr URL
                    var urlR = '/pages/index/index';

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
                                        wx.showModal({
                                            title: 'Error',
                                            content: data.message,
                                            confirmText: 'Ok',
                                            showCancel: false
                                        })
                                    }
                                    countUpFinished++
                                    if (countUpFinished == totalCount) {
                                        app.loading(false)
                                        app.demo(urls, 'permission', function () {
                                            page.setData({
                                                notification: true
                                            })
                                        })
                                    }
                                }
                            })
                        }
                    } else {
                        app.loading(false)
                        app.demo(urls, 'permission', function () {
                            page.setData({
                                notification: true
                            })
                        })
                    }
                } else {
                    wx.hideLoading()
                    wx.hideNavigationBarLoading()

                    wx.showModal({
                        title: 'Error',
                        content: res.data.message,
                        confirmText: 'Ok',
                        showCancel: false
                    })
                }
            },
            fail: function (res) {},
            complete: function (res) {},
        })
    })
}


module.exports.setReview = setReview;
module.exports.getReview = getReview;
module.exports.postReview = postReview;