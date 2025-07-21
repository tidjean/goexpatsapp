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
exports.add = add;
exports.getMainTags = getMainTags;
exports.getAllTags = getAllTags;
exports.createTag = createTag;
exports.generateQrcode = generateQrcode;
exports.refresh = refresh;
exports.addReadmoreLog = addReadmoreLog;
// import * as listingService from './listingService';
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
function add(data, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    var url = 'article/add/';
    if (typeof data.id != 'undefined') {
        url = 'article/edit/';
    }
    app.callApi({
        url,
        data: data,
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
function generateQrcode(id, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'article/generateQrcode/?id=' + id,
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
function getMainTags(fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'article/getMainTags/',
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
function getAllTags(fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'tag/getAll/',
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
function createTag(tag, fnExec = (_r) => { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'tag/createTag/',
        method: 'POST',
        data: {
            tag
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
function refresh(id, fnExec = function () { }) {
    let app = getApp();
    var data = {
        object: 'article',
        action: 'refresh',
        extra: '?id=' + id,
        fnExec
    };
    app.apiCall(data);
}
function addReadmoreLog(lid, fnExec = () => { }) {
    let app = getApp();
    var data = {
        object: 'article',
        method: "POST",
        action: 'addReadmoreLog',
        data: {
            lid
        },
        fnExec
    };
    app.apiCall(data);
}
