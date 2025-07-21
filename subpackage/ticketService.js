"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.buy = buy;
exports.save = save;
exports.get = get;
exports.edit = edit;
exports.refund = refund;
exports.payScannedOwner = payScannedOwner;
exports.payOnwer = payOnwer;
exports.changeOwner = changeOwner;
exports.scan = scan;
exports.delMatrice = delMatrice;
exports.getUserTickets = getUserTickets;
exports.deleteFn = deleteFn;
const userService = __importStar(require("../services/userService"));
function buy(ticket) {
    let app = getApp();
    app.loading();
    userService.getUser(function (userData) {
        if (userData.account != 'registered') {
            app.loading(false);
            var page = getCurrentPages()[getCurrentPages().length - 1];
            page.setData({
                login: true
            });
        }
        else {
            app.loading();
            app.callApi({
                url: 'ticket/prepaid/',
                data: {
                    ticket
                },
                header: {},
                method: 'POST',
                success(resPrepaid) {
                    if (resPrepaid.data.success) {
                        app.loading(false);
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
                                        app.refresh();
                                    }
                                });
                            }
                        });
                    }
                    else {
                        app.loading(false);
                        app.modalError(resPrepaid.data.message);
                    }
                },
                fail() {
                    app.loading(false);
                },
            });
        }
    });
}
function save(ticket, fnExec = function (_r) { }) {
    let app = getApp();
    var api = wx.getStorageSync('api');
    app.loading();
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1;
    }
    var action = (ticket.id > 0) ? 'edit' : 'add';
    app.callApi({
        url: 'ticket/' + action + '/',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            if (typeof ticket.image != 'undefined' && typeof ticket.image == 'string' && (typeof app.globalData.mediasUrl == 'string' && ticket.image.indexOf(app.globalData.mediasUrl) == -1)) {
                wx.uploadFile({
                    url: app.globalData.urlApi + 'ticket/addPicture/?sid=' + res.data.obj.id + '&api=' + api.api,
                    filePath: ticket.image,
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
        }
    });
}
function get(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'ticket/get/?id=' + id;
    app.callApi({
        url: url,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function edit(ticket, fnExec = function (_r) { }) {
    let app = getApp();
    var api = wx.getStorageSync('api');
    app.loading();
    if (ticket.type == 'addpoint') {
        ticket.quantity = -1;
    }
    app.callApi({
        url: 'ticket/edit/',
        data: {
            ticket
        },
        method: 'POST',
        success(res) {
            wx.uploadFile({
                url: app.globalData.urlApi + 'ticket/addPicture/?mid=' + res.data.obj.id + '&api=' + api,
                filePath: ticket.image[0],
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
    });
}
function refund(tid, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'ticket/refund/?tid=' + tid,
        success(res) {
            if (res.data.success) {
                fnExec();
            }
            else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                });
            }
        },
        complete() {
            app.loading(false);
        },
    });
}
function payScannedOwner(id, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'ticket/prePayScannedOwner/?id=' + id,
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
                                url: 'ticket/payScannedOwner/?id=' + id,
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
                            url: '/subpackage/tickets/tickets',
                        });
                    },
                });
            }
        }
    });
}
function payOnwer(id, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'ticket/prePayOwner/?id=' + id,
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
                                url: 'ticket/PayOwner/?id=' + id,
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
                            url: '/subpackage/tickets/tickets',
                        });
                    },
                });
            }
        }
    });
}
function changeOwner(tid, uid, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'ticket/changeOwner/?tid=' + tid + '&uid=' + uid,
        success(res) {
            if (res.data.success) {
                fnExec();
            }
            else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        });
                    }
                });
            }
        },
        complete() {
            app.loading(false);
        },
    });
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
function delMatrice(mid, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'ticket/delMatrice/',
        method: "POST",
        data: {
            mid
        },
        success(res) {
            if (res.data.success) {
                fnExec();
            }
            else {
                app.showModal({
                    title: "MODAL_ERROR",
                    content: res.data.message,
                    showCancel: false,
                    confirmText: "MODAL_OK",
                    success() {
                        app.navigate2({
                            url: '/subpackage/tickets/tickets',
                        });
                    }
                });
            }
        },
        complete() {
            app.loading(false);
        },
    });
}
function getUserTickets(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'ticket/getUserTickets/?id=' + id;
    app.callApi({
        url: url,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function deleteFn(id, fnExec = () => { }) {
    let app = getApp();
    var data = {
        object: 'ticket',
        action: 'delete',
        extra: '?id=' + id,
        fnExec
    };
    app.apiCall(data);
}
