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
exports.getPlace = getPlace;
exports.getTags = getTags;
exports.getAddressFromGeo = getAddressFromGeo;
exports.add = add;
exports.edit = edit;
exports.getMarkers = getMarkers;
exports.saveWifi = saveWifi;
exports.vote = vote;
const userService = __importStar(require("./userService"));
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
function getPlace(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'place/get/?id=' + id,
        success(res) {
            if (res.data.success) {
                fnExec(res.data.obj);
            }
            else {
                app.modalError(res.data.message, true);
            }
        }
    });
}
function getTags(fnExec = function (_r) { }) {
    let app = getApp();
    app.callApi({
        url: 'place/getAllTags/',
        success(res) {
            fnExec(res.data.obj);
        }
    });
}
function getAddressFromGeo(location, fnExec = function (_r) { }) {
    let app = getApp();
    var api = wx.getStorageSync('api');
    if (location !== null && typeof api !== null && (typeof location.jr_latitude === 'undefined' || typeof location.jr_longitude === 'undefined')) {
        app.modalError('MODAL_ERROR_GEOLOCATION');
        return;
    }
    else {
        //force the type of location as LocationDef
        location = location;
        app.loading();
        app.callApi({
            url: 'place/getAddress/?lat=' + location.jr_latitude + '&long=' + location.jr_longitude,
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
}
function add(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    //send the request
    var url = 'place/add/';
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
    var url = 'place/edit/';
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
function getMarkers(dataMarker, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'place/getMarkers/',
        data: dataMarker,
        method: 'POST',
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
function saveWifi(lid, ssid, password, fnExec = () => { }) {
    let app = getApp();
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
    };
    app.apiCall(data);
}
function vote(lid, mid) {
    let app = getApp();
    app.loading();
    var data = {
        listing_id: lid,
        master_id: mid
    };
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
                        });
                    }
                },
            });
        }
        else {
            app.callApi({
                url: 'place/vote/',
                data: data,
                method: 'POST',
                success(res) {
                    if (res.data.success) {
                        app.showModal({
                            title: 'MODAL_THANK_YOU',
                            content: 'MODAL_THANK_YOU_FOR_YOUR_VOTE',
                            confirmText: 'MODAL_OK',
                            showCancel: false,
                            complete() {
                                app.refresh();
                            },
                        });
                    }
                    else {
                        app.modalError(res.data.message);
                    }
                },
                complete() {
                    app.loading(false);
                },
            });
        }
    });
}
