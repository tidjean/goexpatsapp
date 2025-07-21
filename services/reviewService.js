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
exports.postReview = postReview;
exports.getReview = getReview;
exports.getReviewListing = getReviewListing;
exports.reply = reply;
exports.deleteReply = deleteReply;
exports.moderationReply = moderationReply;
exports.vote = vote;
exports.getReviewAI = getReviewAI;
const mediaService = __importStar(require("./mediaService"));
function postReview(data, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    //test if the cureent user is logged
    console.log(app);
    if (!app.globalData.userInfo) {
        app.loading(false);
        app.modalError('MODAL_NEED_REGISTER');
        return;
    }
    if (typeof data.rid && data.rid > 0) {
        var url = 'review/edit/';
        data.id = data.rid;
    }
    else {
        var url = 'review/add/';
    }
    app.callApi({
        url: url,
        data,
        method: 'POST',
        success(res) {
            var returnData = res.data.obj;
            if (res.data.success) {
                //upload the images if there is some
                var medias = wx.getStorageSync('medias');
                wx.removeStorageSync('medias');
                if (medias.length) {
                    mediaService.queueAddMedia(returnData.return.id, returnData.id, 'listing', medias, 0, () => {
                        app.loading(false);
                        fnExec(res.data.obj);
                    });
                }
                else {
                    app.loading(false);
                    fnExec(returnData.id);
                }
            }
            else {
                app.loading(false);
                app.modalError(res.data.message);
            }
        },
    });
}
function getReview(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'review/get/?id=' + id,
        success(res) {
            app.loading(false);
            fnExec(res);
        }
    });
}
function getReviewListing(id, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'content/getbyId/?id=' + id,
        success(res) {
            app.loading(false);
            fnExec(res);
        }
    });
}
function reply(id, reply, fnExec = function (_r) { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'review/reply/?id=' + id,
        method: 'POST',
        data: {
            text: reply
        },
        success(res) {
            if (!res.data.success) {
                app.modalError(res.data.message);
            }
            else {
                fnExec(res.data.obj.id);
            }
            app.loading(false);
        }
    });
}
function deleteReply(id, rid) {
    let app = getApp();
    app.callApi({
        url: 'review/deleteReply/?id=' + id + '&rid=' + rid,
        success(res) {
            if (!res.data.success) {
                app.modalError(res.data.message);
            }
        }
    });
}
function moderationReply(id, fnExec = function () { }) {
    let app = getApp();
    app.loading();
    app.callApi({
        url: 'review/moderationReply/?status=1&id=' + id,
        success(res) {
            if (!res.data.success) {
                app.modalError(res.data.message);
            }
            else {
                fnExec();
            }
        }
    });
}
function vote(id, status, fnExec = (_r) => { }) {
    let app = getApp();
    app.callApi({
        url: 'review/vote&status=' + status + '/?id=' + id,
        success(res) {
            if (!res.data.success) {
                app.modalError(res.data.message);
            }
            fnExec(res.data.success);
        }
    });
}
function getReviewAI(review, id, fnExec = (_r) => { }) {
    let app = getApp();
    const data = {
        text: review,
        id
    };
    app.callApi({
        url: 'review/getReviewAI/',
        method: 'POST',
        data,
        success(res) {
            if (!res.data.success) {
                app.modalError(res.data.message);
            }
            else {
                fnExec(res.data.obj);
            }
        }
    });
}
