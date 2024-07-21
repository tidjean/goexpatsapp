export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';
import * as mediaService from './mediaService'

function add(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    var url = 'event/add/';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                //upload the images if there is some
                var images = wx.getStorageSync('medias')
                wx.removeStorageSync('medias')

                if (images.length) {
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', images, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    app.loading(false)
                    fnExec(res.data)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function edit(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    var url = 'event/edit/';
    var s = wx.getStorageSync("dataPost")

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

export { add, edit }