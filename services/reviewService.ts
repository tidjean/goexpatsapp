import * as mediaService from './mediaService'
import * as userService from './userService'


function postReview(data: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()

    //test if the current user is logged
    userService.getUser(userData => {
        var logged = (userData.account == 'registered') ? true : false
        if (!logged) {
            app.loading(false)
            app.modalError('MODAL_NEED_REGISTER!')
            return
        }
        
        if (typeof data.rid !== 'undefined' && data.rid > 0) {
            var url = 'review/edit/';
            data.id = data.rid
        } else {
            var url = 'review/add/';
        }
        app.callApi({
            url: url,
            data,
            method: 'POST',
            success(res: resGoexpatsApi) {
                var returnData = res.data.obj;
                if (res.data.success) {

                    //upload the images if there is some
                    var medias = data.medias || wx.getStorageSync('medias') || []
                    wx.removeStorageSync('medias')

                    if (medias.length) {
                        // Convertir les médias en array de chemins si nécessaire
                        var mediaPaths = medias.map((media: any) => {
                            return media.src || media;
                        });
                        
                        mediaService.queueAddMedia(returnData.return.id, returnData.id, 'listing', mediaPaths, 0, () => {
                            app.loading(false)
                            fnExec(res.data.obj)
                        })
                    } else {
                        app.loading(false)
                        fnExec(returnData.id)
                    }
                } else {
                    app.loading(false)
                    app.modalError(res.data.message)
                }
            },
        })
    })
}

function getReview(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'review/get/?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function getReviewListing(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'content/getbyId/?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res)
        }
    })
}

function reply(id: number, reply: string, listingId?: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    
    let requestData: any = {
        text: reply
    }
    
    // Ajouter le paramètre ref si listingId est fourni
    if (listingId) {
        requestData.ref = {
            id: listingId
        }
    }
    
    app.callApi({
        url: 'review/reply/?id=' + id,
        method: 'POST',
        data: requestData,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj.id)
            }
            app.loading(false)
        }
    })
}

function deleteReply(id: number, rid: number) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'review/deleteReply/?id=' + id + '&rid=' + rid,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            }
        }
    })
}

function moderationReply(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'review/moderationReply/?status=1&id=' + id,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec()
            }
        }
    })
}

function vote(id: number, status: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'review/vote&status=' + status + '/?id=' + id,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            }
            fnExec(res.data.success)
        }
    })
}

function getReviewAI(review: string, id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    const data = {
        text: review,
        id
    }
    app.callApi({
        url: 'review/getReviewAI/',
        method: 'POST',
        data,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj)
            }
        }
    })
}
export { postReview, getReview, getReviewListing, reply, deleteReply, moderationReply, vote, getReviewAI }