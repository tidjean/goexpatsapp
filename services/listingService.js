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
exports.get = get;
exports.getModeration = getModeration;
exports.claim = claim;
exports.moderateClaim = moderateClaim;
exports.moderation = moderation;
exports.search = search;
exports.getStats = getStats;
exports.publish = publish;
exports.getReviews = getReviews;
exports.getReference = getReference;
const userService = __importStar(require("./userService"));
function get(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'listing/get/?id=' + id,
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function getModeration(fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'listing/getModeration/',
        success(res) {
            app.loading(false);
            fnExec(res.data.obj);
        }
    });
}
function claim(lid, text) {
    let app = getApp();
    app.loading();
    userService.getUser(userData => {
        if (userData.account != 'registered') {
            app.modalError('CLAIM_NEED_LOGIN');
        }
        app.callApi({
            url: 'content/claim/?id=' + lid,
            method: 'POST',
            data: {
                text: text
            },
            success(res) {
                app.loading(false);
                if (res.data.success) {
                    var tmplIds = [
                        app.globalData.subscription['accept'],
                        app.globalData.subscription['reject'],
                    ];
                    wx.requestSubscribeMessage({
                        tmplIds,
                        complete() {
                            if (res.data.success) {
                                app.showModal({
                                    title: 'MODAL_SUCCESS',
                                    content: "MODAL_CLAIM_SUBMITTED",
                                    showCancel: false,
                                    confirmText: "MODAL_OK"
                                });
                            }
                            else {
                                app.modalError(res.data.message);
                            }
                        }
                    });
                }
                else {
                    app.modalError(res.data.message);
                }
            }
        });
    });
}
function moderateClaim(claimId, status, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'content/moderateClaim/?id=' + claimId + "&status=" + status,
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
function moderation(id, state, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'listing/changeState/?id=' + id + '&state=' + state,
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
function search(query, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'content/search/?q=' + query,
        success(res) {
            fnExec(res.data.obj);
        }
    });
}
function getStats(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'listing/getStats/?id=' + id,
        success(res) {
            fnExec(res.data.obj);
        }
    });
}
function publish(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'listing/publish/?id=' + id,
        success(res) {
            fnExec(res.data.obj);
        },
        complete() {
            app.loading(false);
        },
    });
}
function getReviews(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'listing/getReviews/?id=' + id,
        success(res) {
            if (res.data.success) {
                fnExec(res.data.obj);
            }
            else {
                app.modalError(res.data.message);
            }
        }
    });
}
function getReference(url, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'listing/getReference/',
        data: {
            url
        },
        method: 'POST',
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
