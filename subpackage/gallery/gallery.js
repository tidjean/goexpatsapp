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
const mediaService = __importStar(require("../../services/mediaService"));
const app = getApp();
Page({
    /**
     * Page initial data
     */
    data: {
        medias: [],
        lid: 0,
        rid: 0
    },
    order(e) {
        var that = this;
        var order = e.currentTarget.dataset.order;
        var id = e.currentTarget.dataset.id;
        var newOrder = e.detail.value;
        var media1, media2;
        for (var i = 0; i < that.data.medias.length; i++) {
            if (that.data.medias[i].order == newOrder) {
                that.data.medias[i].order = order;
                media1 = that.data.medias[i];
            }
        }
        for (var i = 0; i < that.data.medias.length; i++) {
            if (that.data.medias[i].id == id) {
                that.data.medias[i].order = newOrder;
                media2 = that.data.medias[i];
            }
        }
        app.loading();
        //set the medias list empty
        that.setData({
            medias: []
        });
        //send the request to switch the order
        app.callApi({
            url: 'media/changeOrder/',
            data: {
                medias: [media1, media2]
            },
            method: 'POST',
            success() {
                that.getmedias();
            },
            complete() {
                app.loading(false);
            },
        });
    },
    getmedias() {
        var that = this;
        app.loading();
        app.callApi({
            url: 'content/getGallery/?id=' + that.data.lid + '&rid=' + that.data.rid,
            success(res) {
                that.setData({
                    medias: res.data.obj
                });
            },
            complete() {
                app.loading(false);
            },
        });
    },
    preview(e) {
        var that = this;
        var urls = [];
        for (var i = 0; i < that.data.medias.length; i++) {
            urls.push(that.data.medias[i].url);
        }
        wx.previewImage({
            current: urls[e.currentTarget.dataset.index],
            urls: urls.filter((url) => url !== undefined),
        });
    },
    deletemedia(e) {
        var that = this;
        var id = e.currentTarget.dataset.id;
        //set the medias list empty
        that.setData({
            medias: []
        });
        mediaService.deletedMedia(id, function () {
            that.getmedias();
        });
    },
    back() {
        wx.navigateBack({
            delta: 1,
        });
    },
    uploadmedias() {
        var that = this;
        //set the medias list empty
        that.setData({
            medias: []
        });
        app.globalData.isChoosingImage = true;
        wx.chooseMedia({
            count: 9,
            sizeType: ['original', 'compressed'],
            mediaType: ['image', 'video'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false;
                var medias = [];
                var mediaPaths = [];
                res.tempFiles.forEach(file => {
                    medias.push({
                        type: res.type,
                        src: file.tempFilePath
                    });
                    mediaPaths.push(file.tempFilePath);
                });
                //send to the server
                mediaService.queueAddMedia(that.data.lid, that.data.rid, 'listing', mediaPaths, 0, () => {
                    setTimeout(() => {
                        app.loading(false);
                        that.getmedias();
                    }, 1000);
                });
            }
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        if (typeof options.rid == 'undefined') {
            options.rid = '0';
        }
        if (typeof options.id == 'undefined') {
            options.id = '0';
        }
        this.setData({
            lid: Number(options.id),
            rid: Number(options.rid)
        });
        this.getmedias();
    },
    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {
    },
    /**
     * Lifecycle function--Called when page show
     */
    onShow() {
    },
    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {
    },
    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {
    },
    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {
    },
    /**
     * Called when page reach bottom
     */
    onReachBottom() {
    },
    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {
    }
});
