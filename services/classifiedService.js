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
exports.getReference = exports.getReviews = exports.publish = exports.getStats = exports.search = exports.moderation = exports.moderateClaim = exports.claim = exports.getModeration = exports.get = void 0;
exports.getClassified = getClassified;
exports.getCategories = getCategories;
exports.getCharities = getCharities;
exports.buy = buy;
exports.sold = sold;
exports.getMyItemToSwap = getMyItemToSwap;
exports.getItemToSwap = getItemToSwap;
exports.setSwapAction = setSwapAction;
exports.changeSwapActionStatus = changeSwapActionStatus;
exports.getClassifiedType = getClassifiedType;
exports.validateCharity = validateCharity;
exports.cancelCharity = cancelCharity;
exports.add = add;
exports.edit = edit;
const mediaService = __importStar(require("./mediaService"));
var listingService_1 = require("./listingService");
Object.defineProperty(exports, "get", { enumerable: true, get: function () { return listingService_1.get; } });
Object.defineProperty(exports, "getModeration", { enumerable: true, get: function () { return listingService_1.getModeration; } });
Object.defineProperty(exports, "claim", { enumerable: true, get: function () { return listingService_1.claim; } });
Object.defineProperty(exports, "moderateClaim", { enumerable: true, get: function () { return listingService_1.moderateClaim; } });
Object.defineProperty(exports, "moderation", { enumerable: true, get: function () { return listingService_1.moderation; } });
Object.defineProperty(exports, "search", { enumerable: true, get: function () { return listingService_1.search; } });
Object.defineProperty(exports, "getStats", { enumerable: true, get: function () { return listingService_1.getStats; } });
Object.defineProperty(exports, "publish", { enumerable: true, get: function () { return listingService_1.publish; } });
Object.defineProperty(exports, "getReviews", { enumerable: true, get: function () { return listingService_1.getReviews; } });
Object.defineProperty(exports, "getReference", { enumerable: true, get: function () { return listingService_1.getReference; } });
function getClassified(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'classified/get/?id=' + id,
        success(res) {
            if (res.data.success) {
                res.data.obj.id = id;
                fnExec(res.data.obj);
                app.loading(false);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message, true);
            }
        }
    });
}
function getCategories(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'classified/getCategories/',
        success(res) {
            app.loading(false);
            wx.setStorageSync('categoriesSell', res.data.obj);
            fnExec(res.data.obj);
        }
    });
}
function getCharities(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    var charities = wx.getStorageSync('charities') || [];
    if (charities.length == 0) {
        app.callApi({
            url: 'classified/getCharities/',
            success(res) {
                app.loading(false);
                wx.setStorageSync('charities', res.data.obj);
                fnExec(res.data.obj);
            }
        });
    }
    else {
        app.loading(false);
        fnExec(charities);
    }
}
function buy(id, fnRet = function (_r) { }) {
    let app = getApp();
    app.loading();
    var data = {};
    app.callApi({
        url: 'classified/prepaid/?id=' + id,
        data: data,
        header: {},
        method: 'POST',
        success(resPrepaid) {
            app.loading(false);
            if (resPrepaid.data.success) {
                wx.requestPayment({
                    timeStamp: resPrepaid.data.obj.timeStamp,
                    nonceStr: resPrepaid.data.obj.nonceStr,
                    package: resPrepaid.data.obj.package,
                    signType: 'MD5',
                    paySign: resPrepaid.data.obj.paySign,
                    success(resPayed) {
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
                                        fnRet(resPayed);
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
        },
        fail() {
            app.loading(false);
        },
    });
}
function sendSold(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'classified/sold/?id=' + id,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data.obj);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function sold(id, charity, fnExec = function (_r) { }) {
    let app = getApp();
    if (charity) {
        app.showModal({
            title: 'MODAL_CHARITY',
            content: 'MODAL_CONGRATULATION_CHARITY_SALE',
            confirmText: "MODAL_OK",
            showCancel: false,
            success: () => {
                buy(id, _r => {
                });
            }
        });
    }
    else {
        sendSold(id, fnExec);
    }
}
function getMyItemToSwap(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'classified/getObjectSwap/',
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data.obj);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function getItemToSwap(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'classified/getSwap/?id=' + id,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data.obj);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function setSwapAction(id, toId, action, fnExec = function (_r) { }) {
    let app = getApp();
    // app.loading()
    app.callApi({
        url: 'classified/swapAction/?from_id=' + id + '&to_id=' + toId + '&status=' + action,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function changeSwapActionStatus(id, status, fnExec = function (_r) { }) {
    let app = getApp();
    // app.loading()
    app.callApi({
        url: 'classified/changeSwapActionStatus/?id=' + id + '&status=' + status,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function getClassifiedType(fnExec = function (_r) { }) {
    let app = getApp();
    var types = wx.getStorageSync('classifiedTypes') || [];
    if (types.length == 0) {
        app.callApi({
            url: 'classified/getMainTagsAPI/',
            success(res) {
                wx.setStorageSync('classifiedTypes', res.data.obj);
                app.loading(false);
                fnExec(res.data.obj);
            },
        });
    }
    else {
        app.loading(false);
        fnExec(types);
    }
}
function validateCharity(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'classified/validateCharitySell/?id=' + id,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data);
            }
            else {
                app.modalError(res.data.message);
            }
        },
    });
}
function cancelCharity(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'classified/cancelCharitySell/?id=' + id,
        success(res) {
            app.loading(false);
            if (res.data.success) {
                fnExec(res.data);
            }
            else {
                app.modalError(res.data.message);
            }
        },
    });
}
function add(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    //send the request
    var url = 'classified/add/';
    var s = wx.getStorageSync("dataPost");
    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res) {
            if (res.data.success) {
                //upload the images if there is some
                var medias = wx.getStorageSync('medias');
                wx.removeStorageSync('medias');
                if (medias.length) {
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', medias, 0, () => {
                        app.loading(false);
                        fnExec(res.data.obj);
                    });
                }
                else {
                    app.loading(false);
                    fnExec(res.data.obj);
                }
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function edit(fnExec = function () { }) {
    let app = getApp();
    app.loading();
    //send the request
    var url = 'classified/edit/';
    var s = wx.getStorageSync("dataPost");
    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec();
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
