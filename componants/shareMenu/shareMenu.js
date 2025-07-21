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
const mediaService = __importStar(require("../../services/mediaService"));
const app = getApp();
Component({
    /**
     * Component properties
     */
    properties: {
        showShareMenu: {
            type: Boolean,
            default: false
        },
        noShare: {
            type: Number,
            value: 1
        },
        card: {
            type: Object,
            default: {
                path: '',
                isCard: false,
                isListing: false,
                lid: 0,
            }
        },
        isCard: {
            type: Boolean,
            default: false
        }
    },
    /**
     * Component initial data
     */
    data: {
        modalShare: false
    },
    /**
     * Component methods
     */
    methods: {
        closePop() {
            var that = this;
            that.setData({
                showShareMenu: false,
                modalShare: false
            });
        },
        showShareMoment() {
            app.showModal({
                title: 'MODAL_SHARE_MOMENT_TITLE',
                content: 'MODAL_SHARE_MOMENT_CONTENT',
                showCancel: false,
                confirmText: "MODAL_OK"
            });
        },
        getQrcode() {
            var that = this;
            app.loading();
            app.callApi({
                url: 'poster/qrcodeLink/',
                method: "POST",
                data: {
                    path: that.data.card.path
                },
                success(res) {
                    app.loading(false);
                    wx.previewImage({
                        urls: [res.data.url],
                    });
                },
            });
        },
        getLink() {
            var that = this;
            var path = that.data.card.path;
            wx.showModal({
                cancelText: 'Close',
                confirmText: 'Copy',
                content: path,
                showCancel: true,
                title: 'Link',
                success(res) {
                    if (res.confirm) {
                        that.copyLink();
                    }
                }
            });
        },
        copyLink() {
            wx.setClipboardData({
                data: this.data.card.path,
            });
            wx.showToast({
                title: 'Copied.',
                icon: 'success',
                duration: 2000
            });
        },
        // share() {
        //     var that = this
        //     var page = getCurrentPages()[getCurrentPages().length - 1]
        //     var img = ''
        //     that.data.card.medias.forEach((element: any, i:number) => {
        //         if (element.type == 'photo') {
        //             img = that.data.card.medias[i].src
        //         }
        //     });
        //     if (img == '') {
        //         img = app.globalData.urlApi + '/api//dist/pictures/defaultPicture.png'
        //     }
        //     page.setData({
        //         shareCard: {
        //             path: that.data.card.path,
        //             title: that.data.card.title,
        //             image: img
        //         }
        //     })
        //     this.setData({
        //         modalShare: true
        //     })
        // },
        shareNewImage() {
            var that = this;
            wx.chooseMedia({
                count: 1,
                mediaType: ['image'],
                sizeType: ['original', 'compressed'],
                sourceType: ['album'],
                success: (file) => {
                    var src = file.tempFiles[0].tempFilePath;
                    mediaService.addOneMedia(0, 0, 'listing', src, 'photo', (res) => {
                        app.loading(false);
                        var page = getCurrentPages()[getCurrentPages().length - 1];
                        var img = res.obj.path;
                        if (that.data.isCard) {
                            page.setData({
                                shareCard: {
                                    path: that.data.card.path,
                                    title: that.data.card.title,
                                    image: img
                                }
                            });
                        }
                        else {
                            page.setData({
                                shareCard: {
                                    path: app.getPath(),
                                    title: '',
                                    image: img
                                }
                            });
                        }
                        this.setData({
                            modalShare: true
                        });
                    });
                }
            });
        }
    },
    ready() {
        var that = this;
        if (that.data.card == null) {
            that.data.card = {
                path: app.getPath(),
                isCard: false
            };
            that.setData({
                card: that.data.card
            });
        }
        userService.getUser(user => {
            that.setData({
                isAdmin: user.isAdmin
            });
        });
        if (!that.data.card.isCard) {
            //test if we are in a listing page
            var pages = getCurrentPages();
            var route = pages[pages.length - 1].route;
            if (typeof pages[pages.length - 1].options.id != 'undefined' &&
                (route.includes('places/place') ||
                    route.includes('events/event') ||
                    route.includes('classifieds/classified') ||
                    route.includes('arts/art'))) {
                that.data.card.isListing = true;
                that.data.card.lid = pages[pages.length - 1].options.id;
                that.setData({
                    card: that.data.card
                });
            }
        }
    }
});
