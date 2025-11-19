import * as userService from './userService'
import * as mediaService from './mediaService'
export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';

function getPlace(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'places/' + id,
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message, true)
            }
        }
    })
}

function getTags(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'places/tags',
        success(res: resGoexpatsApi) {
            if (res.data.success && res.data.obj) {
                fnExec(res.data.obj)
            } else {
                console.error('getTags error:', res.data)
                fnExec([]) // Return empty array on error
            }
        },
        fail(err) {
            console.error('getTags API call failed:', err)
            fnExec([]) // Return empty array on error
        }
    })
}

function getAddressFromGeo(location: LocationDef | null, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    var api = wx.getStorageSync('api')
    if (location !== null && typeof api !== null && (typeof location.jr_latitude === 'undefined' || typeof location.jr_longitude === 'undefined')) {
        app.modalError('MODAL_ERROR_GEOLOCATION')
        return
    } else {
        //force the type of location as LocationDef
        location = location as LocationDef

        app.loading()
        app.callApi({
            url: 'places/address?lat=' + location.jr_latitude + '&long=' + location.jr_longitude,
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
}



function getMarkers(dataMarker: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'places/markers',
        data: dataMarker,
        method: 'GET',
        success(res: resGoexpatsApi) {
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

function saveWifi(lid: number, ssid: number, password: string, fnExec = () => { }) {
    let app = getApp<IAppOption>()
    var data = {
        object: 'place',
        action: 'saveWifi',
        method: "POST",
        data: {
            lid,
            ssid,
            password
        },
        fnExec
    }
    app.apiCall(data)
}


function vote(lid: number, mid: number) {
    let app = getApp<IAppOption>()
    app.loading()
    var data = {
        listing_id: lid,
        master_id: mid
    }

    userService.getUser(function (userData) {
        if (userData.account == 'noregistered' || userData.account == 'noPermission') {
            app.showModal({
                title: 'MODAL_NEED_REGISTER',
                content: 'MODAL_CREATE_ACCOUNT_TO_VOTE',
                showCancel: true,
                cancelText: "MODAL_NO",
                confirmText: "MODAL_OK",
                success(res) {
                    if (res.confirm) {
                        app.navigate2({
                            url: '/subpackage_admin/account/account',
                        })
                    }
                },
            })
        } else {
            app.callApi({
                url: 'places/vote',
                data: data,
                method: 'POST',
                success(res: resGoexpatsApi) {
                    if (res.data.success) {
                        app.showModal({
                            title: 'MODAL_THANK_YOU',
                            content: 'MODAL_THANK_YOU_FOR_YOUR_VOTE',
                            confirmText: 'MODAL_OK',
                            showCancel: false,
                            complete() {
                                app.refresh()
                            },
                        })
                    } else {
                        app.modalError(res.data.message)
                    }
                },
                complete() {
                    app.loading(false)
                },
            })
        }
    })
}

export { getPlace, getTags, getAddressFromGeo, getMarkers, saveWifi, vote }