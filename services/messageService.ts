import * as userService from '../services/userService'

/**
 * Message Service - HTTP Polling (Reverted from WebSocket)
 */

/**
 * Get list of conversations (one entry per correspondent with latest message).
 * 
 * @param fnExec - Callback to receive messages
 */
export function getMessages(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    if (!userService.isLoggedIn()) {
        app.loading(false)
        let page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }

    app.loading()
    app.callApi({
        url: `messages`,
        method: 'GET',
        success(res: any) {
            app.loading(false)
            const obj = (res && res.data && res.data.obj) ? res.data.obj : []
            fnExec(obj)
        },
        fail() {
            app.loading(false)
            fnExec([])
        }
    })
}

/**
 * Get conversation with a user via HTTP.
 * 
 * @param uid - The user ID to get conversation with
 * @param fnExec - Callback to receive messages
 */
export function getConversation(uid: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    if (!userService.isLoggedIn()) {
        app.loading(false)
        let page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }

    if (!uid) {
        console.warn('[Message Service] getConversation called without uid')
        fnExec([])
        return
    }

    app.callApi({
        url: `messages/conversation/${uid}`,
        method: 'GET',
        success(res: any) {
            app.loading(false)
            const obj = (res && res.data && res.data.obj) ? res.data.obj : []
            fnExec(obj)
        },
        fail() {
            app.loading(false)
            fnExec([])
        }
    })
}

/**
 * Send a message to a user.
 * 
 * @param uid - The recipient user ID
 * @param message - Message text
 * @param fnExec - Callback on success
 */
export function sendMessage(uid: any, message: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    if (!userService.isLoggedIn()) {
        app.loading(false)
        let page = getCurrentPages()[getCurrentPages().length - 1]
        page.setData({ login: true })
        return
    }
    
    app.callApi({
        url: `messages`,
        method: 'POST',
        data: {
            receiver_id: uid,
            message: message,
            type: 'text'
        },
        success(res: any) {
            // Message sent successfully - Reverb will broadcast it automatically
            console.log('[Message Service] Message sent successfully:', res.obj);
            fnExec(res.obj)
        },
        fail(error) {
            console.error('[Message Service] Send failed:', error)
            fnExec(null)
        }
    })
}

/**
 * Mark a message as read.
 * 
 * @param messageId - Message ID
 * @param fnExec - Optional callback
 */
export function markAsRead(messageId: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    
    app.callApi({
        url: `messages/${messageId}/mark-read`,
        method: 'POST',
        success(res: any) {
            fnExec(res)
        }
    })
}

/**
 * Delete a message.
 * 
 * @param messageId - Message ID to delete
 * @param fnExec - Optional callback
 */
export function deleteMessage(messageId: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    
    app.callApi({
        url: `messages/${messageId}`,
        method: 'DELETE',
        success(res: any) {
            fnExec(res)
        }
    })
}

/**
 * Get user info by UID (legacy endpoint)
 */
export function getUserInfo(uid: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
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
