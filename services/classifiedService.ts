import * as mediaService from './mediaService'

export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';


function getClassified(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'classifieds/' + id,
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                res.data.obj.id = id
                fnExec(res.data.obj)
                app.loading(false)
            } else {
                app.loading(false)
                app.modalError(res.data.message, true)
            }
        }
    })
}

function getCategories(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'classifieds/categories',
        success(res: resGoexpatsApi) {
            app.loading(false)
            wx.setStorageSync('categoriesSell', res.data.obj)
            fnExec(res.data.obj)
        }
    })
}

function getCharities(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    let charities = wx.getStorageSync('charities') || []
    if (charities.length == 0) {
        app.callApi({
            url: 'classifieds/charities',
            success(res: resGoexpatsApi) {
                app.loading(false)
                wx.setStorageSync('charities', res.data.obj)
                fnExec(res.data.obj)
            }
        })
    } else {
        app.loading(false)
        fnExec(charities)
    }
}

function buy(id: number, fnRet = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()

    let data = {}
    app.callApi({
        url: 'classifieds/' + id + '/payment',
        data: data,
        header: {},
        method: 'POST',
        success(resPrepaid: any) {
            app.loading(false)

            if (resPrepaid.data.success) {
                wx.requestPayment({
                    timeStamp: resPrepaid.data.obj.timeStamp,
                    nonceStr: resPrepaid.data.obj.nonceStr,
                    package: resPrepaid.data.obj.package,
                    signType: 'MD5',
                    paySign: resPrepaid.data.obj.paySign,
                    success(resPayed: any) {
                        app.showModal({
                            title: 'MODAL_TRANSACTION_SUCCEED',
                            content: 'CLASSIFIED_THANK_YOU_PURCHASE',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success() {
                                wx.requestSubscribeMessage({
                                    tmplIds: [
                                        app.globalData.subscription['message'],
                                    ],
                                    complete() {
                                        fnRet(resPayed)
                                    }
                                })
                            }
                        })
                    },
                })
            } else {
                app.loading(false)
                app.modalError(resPrepaid.data.message)
            }
        },
        fail() {
            app.loading(false)
        },
    })
}

function sendSold(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'classifieds/' + id + '/mark-sold',
        method: 'POST',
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

function sold(id: number, charity: boolean, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()

    if (charity) {
        app.showModal({
            title: 'MODAL_CHARITY',
            content: 'MODAL_CONGRATULATION_CHARITY_SALE',
            confirmText: "MODAL_OK",
            showCancel: false,
            success: () => {
                buy(id, _r => {

                })
            }
        })
    } else {
        sendSold(id, fnExec)
    }
}

function getMyItemToSwap(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'classifieds/swap-items',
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

function getItemToSwap(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'classifieds/' + id + '/swap-items',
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

function setSwapAction(id: number, toId: number, action: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    // app.loading()
    app.callApi({
        url: 'classifieds/' + id + '/swap/' + toId + '?status=' + action,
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

function changeSwapActionStatus(id: number, status: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    // app.loading()
    app.callApi({
        url: 'classifieds/' + id + '/swap-status?status=' + status,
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

function getClassifiedType(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    let types = wx.getStorageSync('classifiedTypes') || []
    if (types.length == 0) {
        app.callApi({
            url: 'classifieds/types',
            success(res: resGoexpatsApi) {
                wx.setStorageSync('classifiedTypes', res.data.obj)
                app.loading(false)
                fnExec(res.data.obj)
            },
        })
    } else {
        app.loading(false)
        fnExec(types)
    }
}

function validateCharity(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'classifieds/' + id + '/validate-charity',
        method: 'POST',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
    })
}

function cancelCharity(id: number, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'classifieds/' + id + '/cancel-charity',
        method: 'POST',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                fnExec(res.data)
            } else {
                app.modalError(res.data.message)
            }
        },
    })
}


function add(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    const url = 'classified/';
    let s = wx.getStorageSync("dataPost")

    // Debug: Log des données envoyées
    console.log('Données envoyées à l\'API:', s);
    console.log('Type défini:', s.type);
    console.log('jr_categorysell:', s.jr_categorysell);
    console.log('jr_typeclas:', s.jr_typeclas);

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res: resGoexpatsApi) {
            console.log('Réponse de l\'API:', res);
            if (res.data.success) {
                //upload the images if there is some
                let medias = wx.getStorageSync('medias');
                wx.removeStorageSync('medias');
                if (medias.length) {
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', medias, 0, () => {
                        app.loading(false);
                        fnExec(res.data.obj);
                    });
                } else {
                    app.loading(false);
                    fnExec(res.data.obj);
                }
            } else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}

function edit(fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    let s = wx.getStorageSync("dataPost")
    // Prefer explicit id fields (id, lid, contentid)
    const id = (s && (s.id || s.lid || s.contentid)) ? (s.id || s.lid || s.contentid) : null

    let url = `classifieds/${id}`

    app.callApi({
        url: url,
        data: s,
        method: 'PUT',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                app.loading(false)
                fnExec()
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function deleteClassified(id: number, fnExec = function (_r: any) { }) {
    const app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'classifieds/' + id,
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
            app.modalError('Failed to delete classified')
        }
    })
}

export { getClassified, getCategories, getCharities, buy, sold, getMyItemToSwap, getItemToSwap, setSwapAction, changeSwapActionStatus, getClassifiedType, validateCharity, cancelCharity, add, edit, deleteClassified };