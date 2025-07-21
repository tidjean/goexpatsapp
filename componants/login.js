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
const userService = __importStar(require("../services/userService"));
let app = getApp();
Component({
    /**
     * Component properties
     */
    properties: {
        display: {
            type: Boolean,
            // observer: displayObserver
        },
        content: {
            type: String
        },
        quit: {
            type: Boolean,
            default: false
        }
    },
    /**
     * Component initial data
     */
    data: {
        showModal: false,
        nickname: '',
        step: 1,
        userImg: '',
        accept: false
    },
    /**
     * Component methods
     */
    observers: {
        display(key) {
            if (key) {
                var that = this;
                userService.getUser(userData => {
                    if (userData.account == 'blacklisted') {
                        that.setData({
                            showModal: false
                        });
                        userService.showMikeModal();
                    }
                    else {
                        that.setData({
                            showModal: true
                        });
                    }
                });
            }
        }
    },
    methods: {
        onClose() {
            let app = getApp();
            var that = this;
            if (this.data.quit) {
                wx.removeStorageSync('user');
                var pages = getCurrentPages();
                if (pages.length > 1) {
                    wx.navigateBack({
                        delta: 1,
                        success() {
                            if (that.data.step == 2) {
                                userService.login();
                            }
                        }
                    });
                }
                else {
                    wx.reLaunch({
                        url: '/pages/index/index',
                        success() {
                            if (that.data.step == 2) {
                                userService.login();
                            }
                        }
                    });
                }
            }
            else {
                this.setData({
                    showModal: false
                });
                if (that.data.step == 2) {
                    userService.login();
                }
            }
        },
        goTAndC() {
            // wx.openPrivacyContract({}) // This API may not be available in all versions
            console.log('Privacy contract requested');
        },
        createProfile() {
            var that = this;
            if (that.data.accept == false) {
                app.showModal({
                    confirmText: 'OK',
                    content: 'LOGIN_ACCEPT_TERMS_MODAL',
                    showCancel: false,
                    title: 'ERROR_TERMS'
                });
                return;
            }
            else {
                if (this.data.nickname == '') {
                    app.showModal({
                        confirmText: 'OK',
                        content: 'LOGIN_ENTER_NICKNAME_MODAL',
                        showCancel: false,
                        title: 'ERROR_NO_NICKNAME'
                    });
                }
                else {
                    app.loading();
                    var user = wx.getStorageSync('user') || null;
                    var code = user.code;
                    wx.setStorageSync('user', null);
                    var d = {
                        name: that.data.nickname,
                        userImg: '',
                        code
                    };
                    userService.createAccount(d);
                    that.setData({
                        step: 2
                    });
                    app.loading(false);
                }
            }
        },
        changeNickname(e) {
            let nickname = e.detail.value;
            this.setData({
                nickname
            });
        },
        onChooseAvatar() {
            var user = wx.getStorageSync('user') || null;
            userService.saveAvatar(user.wechatId);
        },
        acceptTerms(e) {
            this.setData({
                accept: (e.detail.value[0] == 'true') ? true : false
            });
        },
    },
    ready() {
        //get the strings
        var lnList = wx.getStorageSync('ln');
        this.setData({
            lnList
        });
    }
});
