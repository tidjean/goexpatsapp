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
const languageService = __importStar(require("../../services/languageService"));
const app = getApp();
Page({
    /**
     * 页面的初始数据
     */
    data: {
        url: '',
        originUrl: '',
        title: ''
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        var that = this;
        var api = wx.getStorageSync('api');
        app.onLoad();
        wx.setNavigationBarTitle({
            title: api.name + ' GoExpats',
        });
        var url = decodeURIComponent(options.url || '');
        that.setData({
            originUrl: url
        });
        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                if (user.account != 'registered') {
                    that.setData({
                        login: true
                    });
                }
                else {
                    userService.isMikeFriend(res => {
                        if (res === true) {
                            languageService._t('GROUP_WEBVIEW_TITLE', res => {
                                this.setData({
                                    url,
                                    title: res || ''
                                });
                            });
                        }
                        else {
                            that.setData({
                                url: app.globalData.urlApi + '/mike-' + api.api,
                                title: 'Mike'
                            });
                        }
                    });
                }
            });
        }
        else {
            this.setData({
                url,
                title: options.title
            });
            wx.setNavigationBarTitle({
                title: options.title || ''
            });
        }
        app.loading(false);
    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        var api = wx.getStorageSync('api');
        return {
            title: this.data.title || '',
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        };
    },
    onShareTimeline() {
        var api = wx.getStorageSync('api');
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        };
    }
});
