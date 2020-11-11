var app = getApp()

function getPlace(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=get&id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                wx.showModal({
                    title: 'Error',
                    content: res.data.message,
                    showCancel: false,
                    confirmText: 'Ok',
                    success: function (res) {
                        wx.redirectTo({
                            url: '../index/index',
                        })
                    },
                })
            }
        }
    })
}

function getReviews(id, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getReviews&id=' + id,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function getTags(fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getAllTags',
        success: function (res) {
            fnExec(res.data.obj)
        }
    })
}

function getAddressFromGeo(location, fnExec = function () {}) {
    app.callApi({
        url: 'object=place&action=getAddress&lat=' + location.latitude + '&long=' + location.longitude,
        success: function (res) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

module.exports.getPlace = getPlace
module.exports.getReviews = getReviews
module.exports.getTags = getTags
module.exports.getAddressFromGeo = getAddressFromGeo