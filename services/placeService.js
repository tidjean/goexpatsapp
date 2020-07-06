var app = getApp();
// var user = require('user.js');

function getPlace(id, fnExec = function() {}) {
        app.callApi({
                url: 'object=place&action=get&id=' + id,
                success: function(res) {
                        if (res.data.success) {
                                fnExec(res.data.obj)
                        } else {
                                wx.showModal({
                                        title: 'Error',
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: 'Ok',
                                        success: function(res) {
                                                wx.redirectTo({
                                                        url: '../index/index',
                                                })
                                        },
                                })
                        }
                }
        });
}

function getReviews(id, fnExec = function() {}) {
        app.callApi({
                url: 'object=place&action=getReviews&id=' + id,
                success: function(res) {
                        if (res.data.success) {
                                fnExec(res.data.obj)
                        } else {
                                wx.showModal({
                                        title: 'Error',
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: 'Ok',
                                        success: function(res) {
                                                wx.redirectTo({
                                                        url: '../index/index',
                                                })
                                        },
                                })
                        }
                }
        });
}

function getTags(fnExec = function() {}) {
        app.callApi({
                url: 'object=place&action=getAllTags',
                success: function(res) {
                        fnExec(res.data.obj)
                }
        });
}

module.exports.getPlace = getPlace;
module.exports.getReviews = getReviews;
module.exports.getTags = getTags;