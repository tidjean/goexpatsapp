import * as userService from './userService';

function deletedMedia(mid: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'media/delete/?id=' + mid,
        method: 'GET',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec()
            } else {
                app.modalError(res.data.message)
            }
        },
        complete() {
            app.loading(false)
        },
    })
}

function approvedMedia(mid: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'media/approved/?id=' + mid,
        method: 'GET',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec()
            } else {
                app.modalError(res.data.message)
            }
        },
        complete() {
            app.loading(false)
        },
    })
}

function addMedia(lid: number, rid: number, type: string, image: string, mediatype: string, fnExec = function (_r: any) { }, moderation: number = 0) {
    let app = getApp<IAppOption>()
    //send to the server
    userService.getUser(function (userData: any) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }

        var api = wx.getStorageSync('api')
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + 'media/add/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: image,
            formData: data,
            name: 'file',
            success(res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data)
                }
            }
        })
        fnExec(upload1)
    })
}
function addOneMedia(lid: number, rid: number, type: string, image: string, mediatype: string, fnExec = function (_r: any) { }, moderation = 0) {
    let app = getApp<IAppOption>()
    //send to the server
    userService.getUser(function (userData: any) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }

        var api = wx.getStorageSync('api')
        wx.uploadFile({
            url: app.globalData.urlApi + 'media/add/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: image,
            formData: data,
            name: 'file',
            success(res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data)
                }
            }
        })
    })
}

function addMediaTmp(lid: number, rid: number, type: string, image: string, mediatype: string, fnExec = function (_r: any) { }, moderation: number = 0) {
    let app = getApp<IAppOption>()
    //send to the server
    userService.getUser(function (userData: any) {
        var data = {
            listing_id: lid,
            review_id: rid,
            type,
            moderation,
            mediatype
        }
        var api = wx.getStorageSync('api')
        var upload1 = wx.uploadFile({
            url: app.globalData.urlApi + 'media/addTmp/?code=' + userData.wechatId + '&api=' + api.api,
            formData: data,
            filePath: image,
            name: 'file',
            success(res) {
                var data = JSON.parse(res.data)
                if (data.success == false) {
                    app.modalError(data.message)
                } else {
                    fnExec(data.obj)
                }
            }
        })
        upload1.onProgressUpdate(res => {
            if (res.progress != 100) {
                wx.showToast({
                    title: res.progress + '%',
                    icon: 'loading',
                    duration: 5000,
                    mask: true
                })
            }
        })
    })
}

function queueAddMedia(lid: number, rid: number, type: string, images: MediaTmpDef[], i: number, fnExec = function (_r: any) { }, moderation: number = 0) {
    let app = getApp<IAppOption>()
    if (i == 0) {
        app.loading()
    }
    wx.getSystemInfo({
        success: (result) => {
            var platfom = result.platform

            if (i < images.length) {
                addMedia(lid, rid, type, images[i].src, images[i].type, q => {
                    if (platfom == 'windows') {
                        var j = i + 1
                        queueAddMedia(lid, rid, type, images, j, fnExec, moderation)
                    } else {
                        q.onProgressUpdate((res: any) => {
                            app.loading(false)
                            if (res.progress == 100) {
                                var j = i + 1
                                wx.showToast({
                                    title: j + '/' + images.length + ' ' + '100%',
                                    icon: 'loading',
                                    duration: 5000,
                                    mask: true
                                })
                                queueAddMedia(lid, rid, type, images, j, fnExec, moderation)
                            } else {
                                var c = i + 1
                                wx.showToast({
                                    title: c + '/' + images.length + ' ' + res.progress + '%',
                                    icon: 'loading',
                                    duration: 5000,
                                    mask: true
                                })
                            }
                        })
                    }
                }, moderation)
            } else {
                setTimeout(() => {
                    wx.hideToast()
                    fnExec(null)
                }, 750);
            }

        },
    })

}
export { deletedMedia, approvedMedia, addMedia, addOneMedia, addMediaTmp, queueAddMedia }