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
const promoService = __importStar(require("../../services/promoService"));
const userService = __importStar(require("../../services/userService"));
let app = getApp();
Page({
    /**
     * Page initial data
     */
    data: {
        tab: 'deal',
        promos: [],
        card: {},
        showModalMembership: false,
        member: null,
        pagination: {
            page: 0,
            count: 0
        },
        history: false,
    },
    changeTab(e) {
        this.setData({
            tab: e.currentTarget.dataset.tab
        });
    },
    showBuyMembership() {
        if (this.data.member == false || this.data.member == null) {
            this.setData({
                showModalMembership: true
            });
        }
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
    },
    showMenu() {
        this.setData({
            displayMenu: true
        });
    },
    scan() {
        promoService.scan();
    },
    history() {
        promoService.getAllHistory(0, (promos, pagination) => {
            this.setData({
                promos,
                pagination,
                history: true
            });
        });
    },
    pagination(e) {
        let page = e.currentTarget.dataset.index;
        if (this.data.history) {
            promoService.getAllHistory(0, (promos, pagination) => {
                this.setData({
                    promos,
                    pagination,
                    history: true
                });
            });
        }
        else {
            promoService.getAll(page, (promos, pagination) => {
                this.setData({
                    promos,
                    pagination
                });
            });
        }
        //scroll to the top
        wx.pageScrollTo({
            scrollTop: 0
        });
    },
    onLoad() {
        app.onLoad();
        userService.getUser(user => {
            this.setData({
                user
            });
        });
        promoService.getAll(0, (promos, pagination) => {
            this.setData({
                promos,
                pagination
            });
        });
        promoService.getMembershipCard(res => {
            this.setData({
                card: res.card,
                member: res.user
            });
        });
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
    onShareTimeline() {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        };
    },
    onShareAppMessage() {
        return {
            title: 'Promotions',
            imageUrl: app.globalData.mediasUrl + 'promo.jpg',
            path: app.getPath(),
        };
    }
});
