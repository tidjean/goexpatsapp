// import * as listingService from './listingService';
import * as mediaService from './mediaService';
export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';

function add(data: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    var url = 'article/add/'
    if (typeof data.id != 'undefined') {
        url = 'article/edit/'
    }
    app.callApi({
        url,
        data: data,
        method: 'POST',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                //upload the images if there is some
                var medias = wx.getStorageSync('medias')
                wx.removeStorageSync('medias')
                if (medias.length) {
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', medias, 0, () => {
                        app.loading(false)
                        fnExec(res.data.obj)
                    })
                } else {
                    app.loading(false)
                    fnExec(res.data.obj)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function generateQrcode(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'article/generateQrcode/?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function getMainTags(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'article/getMainTags/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function getAllTags(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'tag/getAll/',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function createTag(tag: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'tag/createTag/',
        method: 'POST',
        data: {
            tag
        },
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function refresh(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'article',
        action: 'refresh',
        extra: '?id=' + id,
        fnExec
    }
    app.apiCall(data)
}

function addReadmoreLog(lid: number, fnExec = () => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'article',
        method: "POST",
        action: 'addReadmoreLog',
        data: {
            lid
        },
        fnExec
    }
    app.apiCall(data)
}

export { add, getMainTags, getAllTags, createTag, generateQrcode, refresh, addReadmoreLog }