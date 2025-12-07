import * as userService from '../services/userService'


function buy(ticket: object) {
    let app = getApp<IAppOption>()
    app.loading()

    userService.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false)

            let page = getCurrentPages()[getCurrentPages().length - 1]
            page.setData({
                login: true
            })
        } else {
            app.loading()
            app.callApi({
                url: 'ticket/prepaid',
                data: {
                    ticket
                },
                header: {},
                method: 'POST',
                success(resPrepaid: any) {
                    if (resPrepaid.data.success) {
                        app.loading(false)
                        wx.requestPayment({
                            timeStamp: resPrepaid.data.obj.timeStamp,
                            nonceStr: resPrepaid.data.obj.nonceStr,
                            package: resPrepaid.data.obj.package,
                            signType: 'MD5',
                            paySign: resPrepaid.data.obj.paySign,
                            success() {
                                app.showModal({
                                    title: 'MODAL_TRANSACTION_SUCCEED',
                                    content: 'TICKET_THANK_PURCHASE_FIND_TICKET_WALLET',
                                    showCancel: false,
                                    confirmText: "MODAL_OK",
                                    success() {
                                        app.refresh()
                                    }
                                })
                            }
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
    })
}

function save(ticket: TicketDef, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    const api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }

    let action = (ticket.id > 0) ? 'edit' : 'add'

    // REST API: POST /api/ticket/ to create, PUT /api/ticket/{id} to update
    let apiUrl = 'ticket'
    let httpMethod = 'POST'

    if (action === 'edit') {
        apiUrl = 'ticket/' + ticket.id
        httpMethod = 'PUT'
    }

    app.callApi({
        url: apiUrl,
        data: {
            ticket
        },
        method: httpMethod,
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.loading(false)
                app.modalError(res.data.message)
                return
            }
            
            if (!res.data.obj) {
                app.loading(false)
                app.modalError('Erreur: réponse du serveur invalide')
                return
            }

            if (typeof ticket.image != 'undefined' && typeof ticket.image == 'string' && (typeof app.globalData.mediasUrl == 'string' && ticket.image.indexOf(app.globalData.mediasUrl) == -1)) {
                // wx.uploadFile({
                //     url: app.globalData.urlApi + 'ticket/addPicture?sid=' + res.data.obj.id + '&api=' + api.api,
                //     filePath: ticket.image,
                //     name: 'file',
                //     success(resP: any) {
                //         app.loading(false)
                //         let data = JSON.parse(resP.data)
                //         if (data.success == false) {
                //             app.modalError(resP.data.message)
                //         } else {
                //             fnExec(res.data.obj)
                //         }
                //     },
                // })
                addPicture(res.data.obj.id, ticket.image, function (_r: any) {
                    app.loading(false)
                    fnExec(res.data.obj)
                })
            } else {
                app.loading(false)
                fnExec(res.data.obj)
            }
        }
    })
}

function addPicture(ticketId: number, imagePath: string, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    const api = wx.getStorageSync('api')
    app.loading()
    wx.uploadFile({
        url: app.globalData.urlApi + 'ticket/addPicture?sid=' + ticketId + '&api=' + api.api,
        filePath: imagePath,
        name: 'file',
        success(resP: any) {
            app.loading(false)
            let data = JSON.parse(resP.data)
            if (data.success == false) {
                app.modalError(resP.data.message)
            } else {
                fnExec(data.obj)
            }
        },
    })
}

function get(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()

    app.loading()
    const url = 'ticket/' + id
    app.callApi({
        url: url,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success && res.data.obj) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message || 'Erreur lors de la récupération du ticket')
            }
        }
    })
}

function edit(ticket: { id: number, image: string, type: string, quantity: number }, fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    const api = wx.getStorageSync('api')
    app.loading()
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1
    }
    app.callApi({
        url: 'ticket/edit/',
        data: {
            ticket
        },
        method: 'POST',
        success(res: resGoexpatsApi) {
            if (!res.data.success) {
                app.loading(false)
                app.modalError(res.data.message)
                return
            }
            
            if (!res.data.obj) {
                app.loading(false)
                app.modalError('Erreur: réponse du serveur invalide')
                return
            }

            // wx.uploadFile({
            //     url: app.globalData.urlApi + 'ticket/addPicture?mid=' + res.data.obj.id + '&api=' + api,
            //     filePath: ticket.image[0],
            //     name: 'file',
            //     success(resP: any) {
            //         app.loading(false)
            //         let data = JSON.parse(resP.data)
            //         if (data.success == false) {
            //             app.modalError(resP.data.message)
            //         } else {
            //             fnExec(res.data.obj)
            //         }
            //     },
            // })
        }
    })
}

function refund(tid: any, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'ticket/' + tid + '/refund',
        method: 'PUT',
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                })
            }
        },
        complete() {
            app.loading(false)
        },
    })
}

function payScannedOwner(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'ticket/prePayScannedOwner?id=' + id,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.showModal({
                    cancelText: "MODAL_CANCEL",
                    confirmText: "MODAL_OK",
                    content: 'TICKET_YOU_PAY_OWNER',
                    showCancel: true,
                    title: 'Pay the owner',
                    success: (r) => {
                        if (r.confirm) {
                            app.callApi({
                                url: 'ticket/payScannedOwner?id=' + id,
                                success(res: resGoexpatsApi) {
                                    app.loading(false)
                                    if (res.data.success) {
                                        app.ln("MODAL_SUCCESS", str => {
                                            wx.showToast({
                                                title: str,
                                                icon: 'success',
                                                duration: 2000
                                            })
                                        })
                                        fnExec()
                                    } else {
                                        app.showModal({
                                            title: "MODAL_ERROR",
                                            content: res.data.message,
                                            showCancel: false,
                                            confirmText: "MODAL_OK",
                                            success() {
                                                fnExec()
                                            },
                                        })
                                    }
                                }
                            })
                        }
                    }
                }, [
                    [],
                    [res.data.obj.price]
                ])
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    },
                })
            }
        }
    })
}

function payOnwer(id: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'ticket/' + id + '/prePayOwner',
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success) {
                app.showModal({
                    cancelText: "MODAL_CANCEL",
                    confirmText: "MODAL_OK",
                    content: 'TICKET_YOU_PAY_OWNER',
                    showCancel: true,
                    title: 'Pay the owner',
                    success: (r) => {
                        if (r.confirm) {
                            app.callApi({
                                url: 'ticket/' + id + '/payOwner',
                                success(res: resGoexpatsApi) {
                                    app.loading(false)
                                    if (res.data.success) {
                                        app.ln("MODAL_SUCCESS", str => {
                                            wx.showToast({
                                                title: str,
                                                icon: 'success',
                                                duration: 2000
                                            })
                                        })
                                        fnExec()
                                    } else {
                                        app.showModal({
                                            title: "MODAL_ERROR",
                                            content: res.data.message,
                                            showCancel: false,
                                            confirmText: "MODAL_OK",
                                            success() {
                                                fnExec()
                                            },
                                        })
                                    }
                                }
                            })
                        }
                    }
                }, [
                    [],
                    [res.data.obj.price]
                ])
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    },
                })
            }
        }
    })
}

function changeOwner(tid: number, uid: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'ticket/changeOwner?tid=' + tid + '&uid=' + uid,
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    }
                })
            }
        },
        complete() {
            app.loading(false)
        },
    })
}

function scan() {
    let app = getApp<IAppOption>()
    wx.scanCode({
        onlyFromCamera: true,
        success(res) {
            if (typeof res.path == 'undefined') {
                app.modalError('TICKET_SCAN_GOEXPAT_CODE')
            } else {
                if (res.path.indexOf('&api=') !== -1) {
                    let pos = res.path.indexOf('&api=')
                    const api = res.path.substring(pos + 5)
                    wx.setStorageSync('redirection', '/' + res.path)
                    app.changeAPI(api)
                } else {
                    app.navigate2({
                        url: '/' + res.path,
                    })
                }
            }
        }
    })
}

function delMatrice(mid: number, fnExec = function () { }) {
    let app = getApp<IAppOption>()
    app.loading()
    app.callApi({
        url: 'ticket/delMatrice/',
        method: "POST",
        data: {
            mid
        },
        success(res: resGoexpatsApi) {
            if (res.data.success) {
                fnExec()
            } else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        })
                    }
                })
            }
        },
        complete() {
            app.loading(false)
        },
    })
}

function getUserTickets(id: number, fnExec = (_r: any) => { }) {
    let app = getApp<IAppOption>()
    app.loading()
    const url = 'ticket/getUserTickets?id=' + id
    app.callApi({
        url: url,
        success(res: resGoexpatsApi) {
            app.loading(false)
            if (res.data.success && res.data.obj) {
                fnExec(res.data.obj)
            } else {
                app.modalError(res.data.message || 'Erreur lors de la récupération des tickets utilisateur')
            }
        }
    })
}

function deleteFn(id: number, fnExec = () => { }) {
    let app = getApp<IAppOption>()
    let data = {
        object: 'ticket',
        action: 'delete',
        extra: '?id=' + id,
        fnExec
    }
    app.apiCall(data)
}

export { buy, save, get, edit, refund, payScannedOwner, payOnwer, changeOwner, scan, delMatrice, getUserTickets, deleteFn, addPicture}