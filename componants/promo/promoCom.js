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
const promoService = __importStar(require("../../services/promoService.js"));
const userService = __importStar(require("../../services/userService.js"));
let app = getApp();
Component({
    /**
     * Component properties
     */
    properties: {
        promo: Object
    },
    /**
     * Component initial data
     */
    data: {
        support: app.globalData.support,
        showConditionModal: false,
        showListModal: false,
        user: {},
    },
    /**
     * Component methods
     */
    methods: {
        delete() {
            promoService.del(this.data.promo.id, () => {
                var pages = getCurrentPages();
                var page = pages[pages.length - 1];
                if (page.route.includes('moderation')) {
                    page.getModeration();
                }
                else {
                    app.refresh();
                }
            });
        },
        moderation() {
            promoService.moderation(this.data.promo.id, () => {
                var pages = getCurrentPages();
                var page = pages[pages.length - 1];
                if (page.route.includes('moderation')) {
                    page.getModeration();
                }
                else {
                    app.refresh();
                }
            });
        },
        qrcode() {
            var that = this;
            userService.getUser(userData => {
                if (userData.account == 'registered') {
                    promoService.getQrcode(this.data.promo.id, (u) => {
                        if (u.action == 'qrcode') {
                            wx.previewImage({
                                urls: [u.qrcode],
                                current: 'current',
                                showmenu: false
                            });
                        }
                        else if (u.action == 'pay') {
                            wx.requestPayment({
                                timeStamp: u.pay.timeStamp,
                                nonceStr: u.pay.nonceStr,
                                package: u.pay.package,
                                signType: 'MD5',
                                paySign: u.pay.paySign,
                                success() {
                                    app.showModal({
                                        title: 'MODAL_TRANSACTION_SUCCEED',
                                        content: 'PROMO_THANK_PURCHASE',
                                        showCancel: false,
                                        confirmText: "MODAL_OK",
                                        success() {
                                            app.refresh();
                                        }
                                    });
                                }
                            });
                        }
                        else if (u.action == 'member') {
                            var pages = getCurrentPages();
                            var page = pages[pages.length - 1];
                            page.showBuyMembership();
                        }
                    });
                }
                else {
                    that.setData({
                        login: true
                    });
                }
            });
        },
        addStaff() {
            var that = this;
            app.loading();
            var url = 'promo/getAddUserQRCode/?id=' + that.data.promo.id;
            app.callApi({
                url,
                success(res) {
                    wx.previewImage({
                        current: '', // 当前显示图片的http链接
                        urls: [res.data.url]
                    });
                    app.loading(false);
                }
            });
        },
        showCondition() {
            this.setData({
                showConditionModal: true
            });
        },
        payOwner() {
            promoService.payOnwer(this.data.promo.id);
        },
        showList() {
            this.setData({
                showListModal: true
            });
        },
        refund(e) {
            var transaction = e.currentTarget.dataset.transaction;
            promoService.refund(transaction, () => {
                app.refresh();
            });
        },
        showBuyMembership() {
            this.setData({
                showModalMembership: true
            });
        },
        buyMembership(e) {
            var id = e.currentTarget.dataset.id;
            promoService.prepaidMembership(id, res => {
                wx.requestPayment({
                    timeStamp: res.timeStamp,
                    nonceStr: res.nonceStr,
                    package: res.package,
                    signType: 'MD5',
                    paySign: res.paySign,
                    success() {
                        app.showModal({
                            title: 'MODAL_TRANSACTION_SUCCEED',
                            content: 'MEMBERSHIP_THANK_PURCHASE',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success() {
                                app.refresh();
                            }
                        });
                    }
                });
            });
        }
    },
    ready() {
        userService.getUser(user => {
            this.setData({
                user
            });
        });
    }
});
