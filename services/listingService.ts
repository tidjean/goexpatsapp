import * as reviewService from './reviewService';
import * as userService from './userService';


function get(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function getModeration(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'listings/moderation',
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function claim(lid: number, text: string) {
    let app = getApp<IAppOption>()
    app.loading()
    userService.getUser(userData => {
        if (userData.account != 'registered') {
            app.modalError('CLAIM_NEED_LOGIN')
        }
        app.callApi({
            url: 'listings/' + lid + '/claim',
            method: 'POST',
            data: {
                text: text
            },
            success(res: resGoexpatsApi) {
                app.loading(false)

                if (res.data.success) {
                    let tmplIds = [
                        app.globalData.subscription['accept'],
                        app.globalData.subscription['reject'],
                    ]
                    wx.requestSubscribeMessage({
                        tmplIds,
                        complete() {
                            if (res.data.success) {
                                app.showModal({
                                    title: 'MODAL_SUCCESS',
                                    content: "MODAL_CLAIM_SUBMITTED",
                                    showCancel: false,
                                    confirmText: "MODAL_OK"
                                })
                            } else {
                                app.modalError(res.data.message)
                            }
                        }
                    })
                } else {
                    app.modalError(res.data.message)
                }
            }
        })
    })
}

function moderateClaim(claimId: number, status: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/' + claimId + '/moderate-claim?status=' + status,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function moderation(id: number, state: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/' + id + '/state?state=' + state,
        method: 'POST',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}

function search(query: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()

    app.callApi({
        url: 'listings/search?q=' + query,
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
        }
    })
}

function getStats(id: number, fnExec = (_r: number) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'listings/' + id + '/stats',
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
        }
    })
}

function publish(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/publish',
        method: 'POST',
        data: { id },
        success(res: resGoexpatsApi) {
            fnExec(res.data.obj)
        },
        complete() {
            app.loading(false)
        },
    })
}

function getReviews(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'reviews?listing_id=' + id,
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                // Normalize callback payload to an object containing reviews array and a total count so
                // pages can merge it into their listing object via Object.assign.
                // Prefer server pagination total when available, otherwise fall back to returned array length.
                const reviews = res.data.obj || [];
                const pagination: any = (res.data as any).pagination;
                const total = pagination && typeof pagination.total !== 'undefined'
                    ? pagination.total
                    : (Array.isArray(reviews) ? reviews.length : 0);
                // Determine if the current user already posted a review for this listing
                let reviewed = false
                try {
                    const currentUser = userService.getUserAsync && userService.getUserAsync()
                    if (currentUser) {
                        const currentId = (currentUser.id || (currentUser.uid as any) || currentUser.uid) + ''
                        for (const r of (Array.isArray(reviews) ? reviews : [])) {
                            const reviewerId = (r.user && (r.user.id || r.user.uid)) || r.user_id || r.created_by || r.uid || r.id_user || null
                            if (reviewerId && (reviewerId + '') === currentId) {
                                reviewed = true
                                break
                            }
                        }
                    }
                } catch (e) {
                    // ignore errors determining reviewed
                }

                fnExec({ reviews: reviews, reviews_count: total, reviewed: reviewed })
            } else {
                app.modalError(res.data.message)
            }
        }
    })
}


function getReference(url: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/reference',
        data: {
            url
        },
        method: 'POST',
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

function save (data: any, callback = (_r: any) => { }) {
    const app = getApp<IAppOption>()
    app.loading()

    try {
        // Temporary debug: persist last save payload to storage and log it so developer can inspect
        if (typeof wx !== 'undefined' && wx && wx.setStorageSync) {
            try {
                wx.setStorageSync('lastSavePayload', data)
            } catch (e) {
                // ignore storage errors
            }
        }
        if (typeof console !== 'undefined' && console.log) console.log('listingService.save payload:', data)
    } catch (e) {
        // suppress
    }

    // Determine target endpoint and HTTP method based on listing type
    const type = (data && data.type) ? data.type : ''

    const typeMap: Record<string, string> = {
        place: 'places',
        event: 'events',
        classified: 'classifieds',
        sell: 'classifieds',
        article: 'articles'
    }

    // If no type found, fallback to legacy endpoint to avoid breaking callers
    const prefix = typeMap[type] || ''

    

    let url = ''
    let method: any = 'POST'

    if (prefix) {
        if (data && data.id) {
            url = `${prefix}/${data.id}`
            method = 'PUT'
        } else {
            url = `${prefix}`
            method = 'POST'
        }
    } else {
        // Legacy fallback: if we have an id but no explicit type, try to infer
        // resource from catid so we can still use PUT for updates.
        if (data && data.id) {
            const catid = (data.catid !== undefined && data.catid !== null) ? data.catid : null;
            const catMap: Record<number, string> = {
                95: 'places',
                228: 'events',
                227: 'classifieds'
            };
            if (catid && (catMap as any)[catid]) {
                url = `${(catMap as any)[catid]}/${data.id}`;
                method = 'PUT';
            } else {
                // fallback to legacy endpoint if we cannot infer resource type
                url = 'listings/save/'
                method = 'POST'
            }
        } else {
            // Legacy fallback when creating new listing without type
            url = 'listing/save/'
            method = 'POST'
        }
    }

    

    app.callApi({
        url,
        method,
        data,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                try {
                    wx.setStorageSync('lastSaveResponse', res.data)
                } catch (e) {}
                wx.showToast({ title: 'Listing saved successfully', icon: 'success' })
                callback(res.data.obj)
            } else {
                try {
                    wx.setStorageSync('lastSaveResponse', res.data)
                } catch (e) {}
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
            try {
                wx.setStorageSync('lastSaveResponse', { success: false, message: 'request failed' })
            } catch (e) {}
            app.modalError('Failed to save listing')
        }
    })
} 

function deleteListing(id: number, fnExec = (_r: any) => { }) {
    const app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listing/' + id,
        method: 'DELETE',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
            app.modalError('Failed to delete listing')
        }
    })
}

function prepaidListing(date: string, id: number, fnExec = (_r: any) => { }) {
    const app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listings/' + id + '/prepaid',
        method: 'POST',
        data: {
            date: date
        },
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
            app.modalError('Failed to set listing as prepaid')
        }
    })
}

function refoundMoment(id: number, fnExec = (_r: any) => { }) {
    const app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listing/'+ id + '/refoundMoment',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
            app.modalError('Failed to refound moment')
        }
    })
}

function confirmMoment(id: number, fnExec = (_r: any) => { }) {
    const app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'listing/confirmMoment?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
        fail() {
            app.loading(false)
            app.modalError('Failed to confirm moment')
        }
    })
}

export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference, save, deleteListing, prepaidListing, refoundMoment, confirmMoment };