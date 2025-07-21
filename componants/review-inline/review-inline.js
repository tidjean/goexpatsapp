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
const userService = __importStar(require("../../services/userService"));
const reviewService = __importStar(require("../../services/reviewService"));
const l = __importStar(require("../../services/languageService"));
let app = getApp();
Component({
    /**
     * Component properties
     */
    properties: {
        lid: Number,
        review: Boolean,
    },
    /**
     * Component initial data
     */
    data: {
        login: false,
        lid: 0,
        review: false,
        occuped: false,
        medias: [],
        user: {},
        commentAI: '',
        data: {
            rid: 0,
            id: 0,
            comment: '',
            review: false,
            ref: {
                id: 0
            },
            rating: '',
            average_price: ''
        },
        ln: {}
    },
    /**
     * Component methods
     */
    methods: {
        changeText(e) {
            //test if user is not NoPermission
            if (this.data.user.account == 'noPermission') {
                app.loading(false);
                this.setData({
                    login: true
                });
            }
            this.data.data.comment = e.detail.value;
            this.setData({
                data: this.data.data
            });
        },
        changeTextAI(e) {
            const commentAI = e.detail.value;
            this.setData({
                commentAI
            });
        },
        next1() {
            var that = this;
            app.loading();
            var data = this.data.data;
            data.review = this.data.review;
            data.ref = {
                id: this.data.lid
            };
            if (that.data.user.account == 'blacklisted') {
                userService.showMikeModal();
            }
            else {
                if (typeof data.comment != 'undefined' && data.comment != '') {
                    //TODO remove the test of user when the call of api OpenAI is validated
                    // if (that.data.user.isAdmin) {
                    //     reviewService.getReviewAI(that.data.data.comment, this.data.lid, (res: any) => {
                    //         that.setData({
                    //             commentAI: res
                    //         })
                    //         reviewService.postReview(data, (res: any) => {
                    //             data.rid = res
                    //             data.id = res
                    //             that.setData({
                    //                 showModalMedia: true,
                    //                 data
                    //             })
                    //             app.loading(false)
                    //         })
                    //     });
                    // } else {
                    reviewService.postReview(data, (res) => {
                        data.rid = res;
                        data.id = res;
                        that.setData({
                            showModalMedia: true,
                            data
                        });
                        app.loading(false);
                    });
                    // }
                }
                else {
                    app.loading(false);
                    app.showModal({
                        title: "MODAL_ERROR",
                        content: "MODAL_REVIEW_EMPTY",
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    });
                }
            }
        },
        next2(e) {
            var that = this;
            app.loading();
            var data = this.data.data;
            if (e.currentTarget.dataset.ai == 1) {
                data.comment = this.data.commentAI;
            }
            wx.setStorageSync('medias', this.data.medias);
            reviewService.postReview(data, () => {
                that.pass();
                app.loading(false);
            });
        },
        pass() {
            this.setData({
                showModalMedia: false,
                data: {
                    rid: 0,
                    id: 0,
                    comment: '',
                    review: false,
                    ref: {
                        id: 0
                    },
                    rating: '',
                    average_price: ''
                },
                medias: [],
            });
            var pages = getCurrentPages();
            var page = pages[pages.length - 1];
            page.getReview();
        },
        selectMedia() {
            var that = this;
            wx.chooseMedia({
                count: 9 - this.data.medias.length,
                mediaType: ['image', 'video'],
                sizeType: ['original', 'compressed'],
                sourceType: ['album', 'camera'],
                success(res) {
                    res.tempFiles.forEach(file => {
                        var media = {
                            type: res.type,
                            src: file.tempFilePath
                        };
                        that.data.medias.push(media);
                    });
                    that.setData({
                        medias: that.data.medias
                    });
                }
            });
        },
        bindchangeStars(e) {
            var that = this;
            that.data.data.rating = e.detail.value;
            that.setData({
                data: that.data.data
            });
        },
        changePrice(e) {
            var that = this;
            that.data.data.average_price = e.detail.value;
            that.setData({
                data: that.data.data
            });
        },
    },
    ready() {
        var that = this;
        that.setData({
            ln: {
                review: "REVIEW_WRITE_REVIEW",
                comment: "REVIEW_WRITE_COMMENT",
                ADDLISTING_AVERAGE_PRICE: "ADDLISTING_AVERAGE_PRICE",
            }
        });
        if (typeof that.data.ln === 'object') {
            Object.entries(that.data.ln).map(item => {
                l._t(item[1], r => {
                    var ln = that.data.ln;
                    ln[item[0]] = r;
                    this.setData({
                        ln
                    });
                });
            });
        }
        userService.getUser(user => {
            that.setData({
                user
            });
        });
        return new Promise(() => {
            let text = that.data.ln.comment;
            let textArray = text.split('');
            let countText = textArray.length;
            function t(index) {
                that.setData({
                    placeholder: text.slice(0, index + 1)
                });
                var time = 70 + Math.floor((Math.random() * 100) + 1);
                setTimeout(() => {
                    i++;
                    if (i == countText) {
                        i = 0;
                        setTimeout(() => {
                            t(0);
                        }, 1000);
                    }
                    else {
                        t(i);
                    }
                }, time);
            }
            var i = 0;
            t(i);
        });
    }
});
