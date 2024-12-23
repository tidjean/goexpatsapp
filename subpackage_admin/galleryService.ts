import * as userService from '../services/userService';

function getMaxnb_views(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/getMaxnb_views/',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                app.loading(false)
                fnExec(res.data.obj.max)
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        }
    })
}

function add(a: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/add/',
        method: "POST",
        data: a,
        success(res: resGoexpatsApi) {
            app.loading(false)
            fnExec(res.data.obj)
        }
    })
}

function previewFile(media: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var api = wx.getStorageSync('api')
    app.loading()
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/previewFile/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: media, //文件临时路径
            name: 'file',
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success(res: WechatMiniprogram.UploadFileSuccessCallbackResult) {
                app.loading(false)
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
    })
}

function initAdd(a: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/add/',
        data: a,
        method: 'POST',
        success: (result: any) => {
            app.loading(false)
            fnExec(result.data.obj)
        },
    })
}

function edit(a: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/edit/',
        data: a,
        method: 'POST',
        success: (result: any) => {
            app.loading(false)
            fnExec(result)
        },
    })
}

function buy(pid: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    userService.getUser(user => {
        if (user.isAdmin) {
            app.showModal({
                cancelText: 'MODAL_NO',
                confirmText: 'MODAL_YES',
                content: 'MARKETING_ADMIN_PAY_OR_NOT',
                showCancel: true,
                title: 'MARKETING_ADMIN_PAY_OR_NOT_TITLE',
                success: (result) => {
                    if (result.confirm) {
                        payPeriod(pid, false, fnExec)
                    } else {
                        payPeriod(pid, true, fnExec)
                    }
                },
            })
        } else {
            payPeriod(pid, false, fnExec)
        }
    })
}

function payPeriod(pid: number, noPay: boolean, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var url = 'gallery/prepaid/?pid=' + pid

    if (noPay) {
        url += '&payed=1'
    }
    app.callApi({
        url,
        success(resPrepaid: any) {
            app.loading(false)

            if (noPay) {
                wx.requestSubscribeMessage({
                    tmplIds: [
                        app.globalData.subscription['message'],
                    ],
                    complete() {
                        fnExec(null)
                    }
                })
            } else {
                if (resPrepaid.data.success) {
                    wx.requestPayment({
                        timeStamp: resPrepaid.data.obj.timeStamp,
                        nonceStr: resPrepaid.data.obj.nonceStr,
                        package: resPrepaid.data.obj.package,
                        signType: 'MD5',
                        paySign: resPrepaid.data.obj.paySign,
                        success(resPayed) {
                            app.showModal({
                                title: "MODAL_TRANSACTION_SUCCEED",
                                content: 'MODAL_BANNER_WILL_MODERATE',
                                showCancel: false,
                                confirmText: "MODAL_OK",
                                success() {
                                    wx.requestSubscribeMessage({
                                        tmplIds: [
                                            app.globalData.subscription['message'],
                                        ],
                                        complete() {
                                            fnExec(resPayed)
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
            }
        },
        fail() {
            app.loading(false)
        },
    })
}

function getBanners(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/getBanners/',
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

function getAdminBanners(fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/getAdminBanners/',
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

function getBanner(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/getBanner/?id=' + id,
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

function getDisponibilities(start: string, end: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/getDisponibilities/?start=' + start + '&end=' + end,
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

function editBanner(a: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    var api = wx.getStorageSync('api')
    app.loading()
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/editMedia/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: a.media, //文件临时路径
            name: 'file',
            formData: a,
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success(res: WechatMiniprogram.UploadFileSuccessCallbackResult) {
                app.loading(false)
                var r = JSON.parse(res.data)
                fnExec(r.obj)
            }
        })
    })
}

function moderate(id: number, status: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/moderate/?id=' + id + '&status=' + status,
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

function editPeriod(pid: number, start: string, end: string, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/editPeriod/?id=' + pid,
        method: "POST",
        data: {
            start,
            end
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

function renew(pid: number, packageBanner: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/renew/?id=' + pid,
        method: 'POST',
        data: {
            package: packageBanner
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

function refund(pid: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'gallery/refund/?id=' + pid,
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

function deleteBanner(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/delete/?id=' + id,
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

function changeCities(id: number, cities: any, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.callApi({
        url: 'gallery/changeCities/?id=' + id,
        method: 'POST',
        data: {
            cities
        },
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
export { getMaxnb_views, add, buy, getBanners, getAdminBanners, getBanner, getDisponibilities, editBanner, edit, moderate, deleteBanner, initAdd, editPeriod, renew, refund, previewFile, changeCities }