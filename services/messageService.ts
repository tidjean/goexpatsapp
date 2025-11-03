import * as userService from '../services/userService'


function getConversations(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    // Prefer synchronous check to avoid race conditions
    if (!userService.isLoggedIn()) {
        app.loading(false)
        var page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }

    app.loading()
    app.callApi({
        url: 'message/getMyConversations/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            const obj = (res && res.data && res.data.obj) ? res.data.obj : []
            fnExec(obj)
        }
    })
}

function getConversation(uid: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    if (!userService.isLoggedIn()) {
        app.loading(false)
        var page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }

    if (!uid) {
        console.warn('messageService.getConversation called without uid');
        fnExec([])
        return
    }

    app.callApi({
        url: 'message/getConversation/?uid=' + uid,
        success(res: resGoexpatsApi) {
            app.loading(false)
            const obj = (res && res.data && res.data.obj) ? res.data.obj : []
            fnExec(obj)
        }
    })
}

function sendMessage(uid: any, message: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    if (!userService.isLoggedIn()) {
        app.loading(false)
        var page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }

    app.callApi({
        url: 'message/sendMessage/',
        method: 'POST',
        data: { uid, message },
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
        }
    })
}

/**
 * Fetch user info by UID directly using old API
 */
function getUserInfo(uid: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    // Use old API endpoint directly: ?object=user&action=getUserFn&id=<uid>
    wx.request({
        url: app.globalData.urlApi + '?object=user&action=getUserFn&id=' + uid,
        success(res: any) {
            const obj = (res.data && res.data.obj) ? res.data.obj : null
            fnExec(obj)
        },
        fail() {
            fnExec(null)
        }
    })
}

export { getConversations, getConversation, sendMessage, getUserInfo }