import * as userService from '../services/userService'


function getConversations(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    userService.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.loading()
            app.callApi({
                url: 'message/getMyConversations/',
                success(res: resGoexpatsApi) {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            })
        }
    })
}

function getConversation(uid: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    userService.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            // app.loading()
            app.callApi({
                url: 'message/getConversation/?uid=' + uid,
                success(res: resGoexpatsApi) {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            })
        }
    })
}

function sendMessage(uid: any, message: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    userService.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            var page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.callApi({
                url: 'message/sendMessage/',
                method: 'POST',
                data: {
                    uid,
                    message
                },
                success(res: resGoexpatsApi) {
                    fnExec(res.data.obj)
                }
            })
        }
    })
}

export { getConversations, getConversation, sendMessage }