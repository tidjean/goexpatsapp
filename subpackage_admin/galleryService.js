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
exports.getMaxnb_views = getMaxnb_views;
exports.add = add;
exports.buy = buy;
exports.getBanners = getBanners;
exports.getAdminBanners = getAdminBanners;
exports.getBanner = getBanner;
exports.getDisponibilities = getDisponibilities;
exports.editBanner = editBanner;
exports.edit = edit;
exports.moderate = moderate;
exports.deleteBanner = deleteBanner;
exports.initAdd = initAdd;
exports.editPeriod = editPeriod;
exports.renew = renew;
exports.refund = refund;
exports.previewFile = previewFile;
exports.changeCities = changeCities;
const userService = __importStar(require("../services/userService"));
function getMaxnb_views(fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/getMaxnb_views/',
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj.max);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function add(a, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/add/',
        method: "POST",
        data: a,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function previewFile(media, fnExec = (_r) => { }) {
    let app = getApp();
    var api = wx.getStorageSync('api');
    app.loading();
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/previewFile/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: media, //文件临时路径
            name: 'file',
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success(res) {
                app.loading(false);
                var r = JSON.parse(res.data);
                fnExec(r.obj);
            }
        });
    });
}
function initAdd(a, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/add/',
        data: a,
        method: 'POST',
        success: (result) => {
            app.loading(false);
            fnExec(result.data.obj);
        },
    });
}
function edit(a, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/edit/',
        data: a,
        method: 'POST',
        success: (result) => {
            app.loading(false);
            fnExec(result);
        },
    });
}
function buy(pid, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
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
                        payPeriod(pid, false, fnExec);
                    }
                    else {
                        payPeriod(pid, true, fnExec);
                    }
                },
            });
        }
        else {
            payPeriod(pid, false, fnExec);
        }
    });
}
function payPeriod(pid, noPay, fnExec = (_r) => { }) {
    let app = getApp();
    var url = 'gallery/prepaid/?pid=' + pid;
    if (noPay) {
        url += '&payed=1';
    }
    app.callApi({
        url,
        success(resPrepaid) {
            app.loading(false);
            if (noPay) {
                wx.requestSubscribeMessage({
                    tmplIds: [
                        app.globalData.subscription['message'],
                    ],
                    complete() {
                        fnExec(null);
                    }
                });
            }
            else {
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
                                            fnExec(resPayed);
                                        }
                                    });
                                }
                            });
                        },
                    });
                }
                else {
                    app.loading(false);
                    app.modalError(resPrepaid.data.message);
                }
            }
        },
        fail() {
            app.loading(false);
        },
    });
}
function getBanners(fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/getBanners/',
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function getAdminBanners(fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/getAdminBanners/',
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function getBanner(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/getBanner/?id=' + id,
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function getDisponibilities(start, end, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/getDisponibilities/?start=' + start + '&end=' + end,
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function editBanner(a, fnExec = (_r) => { }) {
    let app = getApp();
    var api = wx.getStorageSync('api');
    app.loading();
    userService.getUser(function (userData) {
        wx.uploadFile({
            url: app.globalData.urlApi + '/gallery/editMedia/?code=' + userData.wechatId + '&api=' + api.api,
            filePath: a.media, //文件临时路径
            name: 'file',
            formData: a,
            header: {
                'Content-Type': 'multipart/form-data;charset=utf-8'
            },
            success(res) {
                app.loading(false);
                var r = JSON.parse(res.data);
                fnExec(r.obj);
            }
        });
    });
}
function moderate(id, status, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/moderate/?id=' + id + '&status=' + status,
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function editPeriod(pid, start, end, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/editPeriod/?id=' + pid,
        method: "POST",
        data: {
            start,
            end
        },
        success(res) {
            app.loading(false);
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function renew(pid, packageBanner, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/renew/?id=' + pid,
        method: 'POST',
        data: {
            package: packageBanner
        },
        success(res) {
            app.loading(false);
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function refund(pid, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'gallery/refund/?id=' + pid,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function deleteBanner(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/delete/?id=' + id,
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function changeCities(id, cities, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'gallery/changeCities/?id=' + id,
        method: 'POST',
        data: {
            cities
        },
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data.obj);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
