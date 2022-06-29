var app = getApp()
var user = require('../../services/user.js')

function getConversations(fnExec = function () {}) {
    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.loading()
            app.callApi({
                url: 'object=message&action=getMyConversations',
                success: function (res) {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            })
        }
    })
}

function getConversation(uid, fnExec = function () {}) {
    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            // app.loading()
            app.callApi({
                url: 'object=message&action=getConversation&uid=' + uid,
                success: function (res) {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            })
        }
    })
}

function sendMessage(uid, message, fnExec = function () {}) {
    user.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.callApi({
                url: 'object=message&action=sendMessage',
                method: 'POST',
                data: {
                    uid,
                    message
                },
                success: function (res) {
                    fnExec(res.data.obj)
                }
            })
        }
    })
}
module.exports.getConversations = getConversations;
module.exports.getConversation = getConversation;
module.exports.sendMessage = sendMessage;