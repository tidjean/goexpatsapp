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
exports.edit = edit;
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
const mediaService = __importStar(require("./mediaService"));
function add(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    //send the request
    var url = 'event/add/';
    var s = wx.getStorageSync("dataPost");
    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res) {
            if (res.data.success) {
                //upload the images if there is some
                var images = wx.getStorageSync('medias');
                wx.removeStorageSync('medias');
                if (images.length) {
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', images, 0, () => {
                        app.loading(false);
                        fnExec(res.data);
                    });
                }
                else {
                    app.loading(false);
                    fnExec(res.data);
                }
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
function edit(fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    //send the request
    var url = 'event/edit/';
    var s = wx.getStorageSync("dataPost");
    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res) {
            if (res.data.success) {
                app.loading(false);
                fnExec(res.data);
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        }
    });
}
