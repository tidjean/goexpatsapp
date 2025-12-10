import * as mediaService from './mediaService'
import * as userService from './userService'


function postReview(data: any, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()

    // Ensure user is logged in synchronously to avoid races
    if (!userService.isLoggedIn()) {
        app.loading(false)
        app.modalError('MODAL_NEED_REGISTER!')
        return
    }
    const userData = userService.getUserAsync();
        
        // Prepare payload for new API:
        // - Create: POST /api/reviews with { listing_id, rating, comments, title }
        // - Update: PUT /api/reviews/{id} with { rating?, comments?, title? }
        let url = '';
        let method: 'POST' | 'PUT' = 'POST';

        // Map legacy fields to new API fields
        if (typeof data.rid !== 'undefined' && data.rid > 0) {
            url = 'reviews/' + data.rid;
            method = 'PUT';
        } else {
            url = 'reviews';
            method = 'POST';
        }

        // Build request payload expected by new API
        const payload: any = {};
        // listing id: prefer ref.id, then data.id or data.lid
        payload.listing_id = (data.ref && data.ref.id) ? data.ref.id : (data.id || data.lid || data.listing_id || 0);
        // comments field
        payload.comments = data.comment || data.comments || '';
        // rating
        if (typeof data.rating !== 'undefined') payload.rating = Number(data.rating);
        // title
        if (typeof data.title !== 'undefined') payload.title = data.title;
        // user_id (required since authentication is temporarily disabled)
    payload.user_id = (userData && (userData.id || userData.uid)) ? (userData.id || userData.uid) : (data.user_id || 0);

        app.callApi({
            url: url,
            data: payload,
            method: method,
            header: {
                'Content-Type': 'application/json'
            },
            success(res: resGoexpatsApi) {
                const returnData = res.data.obj;
                if (res.data.success) {
                    // upload the images if there is some
                    const medias = data.medias || wx.getStorageSync('medias') || [];
                    wx.removeStorageSync('medias');

                    const reviewId = returnData?.id || returnData?.reviewid || returnData?.reviewId || 0;
                    const listingId = returnData?.pid || payload.listing_id || 0;

                    if (medias && medias.length) {
                        // Convert medias to array of paths
                        const mediaPaths = medias.map((m: any) => m.src || m);
                        mediaService.queueAddMedia(listingId, reviewId, 'listing', mediaPaths, 0, () => {
                            app.loading(false);
                            const pages: any[] = (typeof getCurrentPages === 'function') ? getCurrentPages() as any[] : [];
                            if (pages && pages.length) {
                                const currentPage = pages[pages.length - 1];
                                if (currentPage && typeof currentPage.getReview === 'function') {
                                    try { currentPage.getReview(); } catch (e) { console.error(e); }
                                }
                            }
                            fnExec(returnData.id || reviewId);
                        });
                    } else {
                        app.loading(false);
                        fnExec(returnData.id || reviewId);
                    }
                } else {
                    app.loading(false);
                    app.modalError(res.data.message);
                }
            },
        });
}

function getReview(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'reviews/' + id,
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
        url: 'content/getbyId?id=' + id,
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
    
    // Ensure we post the reply as the authenticated user so the server can
    // correctly mark it as published for admins. Use userService.getUser to
    // wait for userReady and obtain the current user (including wechatId/token).
    try {
        // If the user is not logged in, prompt for login first
        if (!userService.isLoggedIn()) {
            app.loading(false)
            app.modalError('MODAL_NEED_REGISTER!')
            return
        }

        userService.getUser(function(userData: any) {
            // attach ref if present (already done above) and call API
            app.callApi({
                url: 'reviews/' + id + '/reply',
                method: 'POST',
                data: requestData,
                success(res: resGoexpatsApi) {
                    console.log('Reply API call success:', res.data)
                    if (!res.data.success) {
                        app.modalError(res.data.message)
                    } else {
                        console.log('Calling fnExec with reply id:', res.data.obj.id)
                        fnExec(res.data.obj.id)
                    }
                    app.loading(false)
                }
            })
        })
    } catch (e) {
        console.log('Error in reply function, using fallback:', e)
        // Fallback: try to send request even on error to avoid blocking UX
        app.callApi({
            url: 'reviews/' + id + '/reply',
            method: 'POST',
            data: requestData,
            success(res: resGoexpatsApi) {
                console.log('Fallback reply API call success:', res.data)
                if (!res.data.success) {
                    app.modalError(res.data.message)
                } else {
                    console.log('Calling fnExec in fallback with reply id:', res.data.obj.id)
                    fnExec(res.data.obj.id)
                }
                app.loading(false)
            }
        })
    }
}

function getReplies(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'reviews/' + id + '/getReplies',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj)
            }
        }
    })
}

function deleteReply(id: number, rid: number) {
    let app = getApp<IAppOption>()
    // The legacy API expects: POST /api/review/deleteReply with parameters:
    // - id: the review id (listing/review parent)
    // - rid: the reply id to delete
    // Our function signature is deleteReply(replyId, reviewId) so map accordingly.
    app.callApi({
        url: 'reviews/' + id + '/deleteReply/' + rid,
        method: 'DELETE',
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
        url: 'reviews/' + id + '/moderationReply/1',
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
        url: 'reviews/' + id + '/vote/' + status,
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
        method: 'GET',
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
export { postReview, getReview, getReviewListing, reply, deleteReply, moderationReply, vote, getReviewAI, getReplies }

/**
 * Delete a review by id (legacy compatibility).
 * Calls DELETE /api/reviews/{id}
 */
function deleteReview(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'reviews/' + id,
        method: 'DELETE',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec(res.data.obj)
            }
        }
    })
}


/**
 * Validate a review by id (legacy compatibility).
 * Calls POST /api/reviews/{id}/validate
 */
function validateReview(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'reviews/' + id + '/validate',
        method: 'POST',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (!res.data.success) {
                app.modalError(res.data.message)
            } else {
                fnExec()
            }
        }
    })
}

// Export under the name `delete` to match requested API: reviewService.delete(...)
export { deleteReview as delete, validateReview }