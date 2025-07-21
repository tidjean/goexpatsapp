"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.save = save;
exports.del = del;
exports.moderation = moderation;
exports.get = get;
exports.getAll = getAll;
exports.getAllHistory = getAllHistory;
exports.getRoles = getRoles;
exports.getQrcode = getQrcode;
exports.getMembershipCard = getMembershipCard;
exports.prepaidMembership = prepaidMembership;
exports.scan = scan;
exports.payOnwer = payOnwer;
exports.refund = refund;
exports.changeOwner = changeOwner;
function save(data, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var api = wx.getStorageSync('api');
    app.callApi({
        url: 'promo/save/',
        method: "POST",
        data,
        success(res) {
            //test if res.data is an object
            if (typeof res.data != 'object') {
                app.loading(false);
                app.modalError('API_ERROR');
            }
            else if (typeof data.image != 'undefined' && typeof data.image == 'string' && data.image.indexOf(app.globalData.mediasUrl) == -1) {
                wx.uploadFile({
                    url: app.globalData.urlApi + 'promo/addPicture/?id=' + res.data.obj + '&api=' + api.api,
                    filePath: data.image,
                    name: 'file',
                    success(resP) {
                        app.loading(false);
                        var data = JSON.parse(resP.data);
                        if (data.success == false) {
                            app.modalError(resP.data.message);
                        }
                        else {
                            fnExec(res.data.obj);
                        }
                    },
                });
            }
            else {
                app.loading(false);
                if (res.data.success == false) {
                    app.modalError(res.data.message);
                }
                else {
                    fnExec(res.data.obj);
                }
            }
        },
        fail(res) {
            app.loading(false);
            app.modalError(res.data.message);
        }
    });
}
function get(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'promo/get/?id=' + id;
    app.callApi({
        url: url,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function del(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'promo/delete/?id=' + id;
    app.callApi({
        url: url,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function moderation(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'promo/moderation/?id=' + id;
    app.callApi({
        url: url,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function getRoles(fnExec = (_r) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'getRoles',
        fnExec
    };
    app.apiCall(data);
}
function getAll(page, fnExec = (_r, _p) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'getAll',
        extra: '?page=' + page,
        fnExec
    };
    app.apiCall(data);
}
function getAllHistory(page, fnExec = (_r, _p) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'getAllHistory',
        extra: '?page=' + page,
        fnExec
    };
    app.apiCall(data);
}
function getQrcode(id, fnExec = (_r) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'getQrcode',
        extra: '?id=' + id,
        fnExec
    };
    app.apiCall(data);
}
function getMembershipCard(fnExec = (_r) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'getMembershipCard',
        fnExec
    };
    app.apiCall(data);
}
function prepaidMembership(id, fnExec = (_r) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'prepaidMembership',
        extra: '?id=' + id,
        fnExec
    };
    app.apiCall(data);
}
function scan() {
    let app = getApp();
    wx.scanCode({
        onlyFromCamera: true,
        success(res) {
            if (typeof res.path == 'undefined') {
                app.modalError('TICKET_SCAN_GOEXPAT_CODE');
            }
            else {
                if (res.path.indexOf('&api=') !== -1) {
                    var pos = res.path.indexOf('&api=');
                    var api = res.path.substring(pos + 5);
                    wx.setStorageSync('redirection', '/' + res.path);
                    app.changeAPI(api);
                }
                else {
                    app.navigate2({
                        url: '/' + res.path,
                    });
                }
            }
        }
    });
}
function payOnwer(id, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'promo/prePayOwner/?id=' + id,
        success(res) {
            app.loading(false);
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
                                url: 'promo/PayOwner/?id=' + id,
                                success(res) {
                                    app.loading(false);
                                    if (res.data.success) {
                                        app.ln("MODAL_SUCCESS", str => {
                                            wx.showToast({
                                                title: str,
                                                icon: 'success',
                                                duration: 2000
                                            });
                                        });
                                        fnExec();
                                    }
                                    else {
                                        app.showModal({
                                            title: "MODAL_ERROR",
                                            content: res.data.message,
                                            showCancel: false,
                                            confirmText: "MODAL_OK",
                                            success() {
                                                fnExec();
                                            },
                                        });
                                    }
                                }
                            });
                        }
                    }
                }, [
                    [],
                    [res.data.obj.price]
                ]);
            }
            else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/promo/promos',
                        });
                    },
                });
            }
        }
    });
}
function refund(transaction, fnExec = (_r) => { }) {
    let app = getApp();
    var data = {
        object: 'promo',
        action: 'refund',
        data: {
            transaction
        },
        fnExec
    };
    app.apiCall(data);
}
function changeOwner(id, uid, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    var dataPost = {
        id,
        uid
    };
    var data = {
        object: 'promo',
        action: 'changeOwner',
        data: dataPost,
        fnExec
    };
    app.apiCall(data);
}
