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
const userService = __importStar(require("../../services/userService.js"));
const ticketService = __importStar(require("../../subpackage/ticketService.js"));
let app = getApp();
Page({
    /**
     * Page initial data
     */
    data: {},
    scan() {
        ticketService.scan();
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this;
        userService.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false);
                app.showModal({
                    title: "TICKET_NO_ACCOUNT",
                    content: "TICKET_CREATE_ACCOUNT",
                    confirmText: "TICKET_OK",
                    showCancel: false,
                    success(res) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '/subpackage_admin/account/account'
                            });
                        }
                    }
                });
            }
            else {
                switch (options.option) {
                    case 'scan':
                        app.callApi({
                            url: 'ticket/scan/?id=' + options.id + '&wecheck=' + options.wecheck,
                            success(res) {
                                that.setData({
                                    message: res.data.message,
                                    success: res.data.success
                                });
                            }
                        });
                        break;
                    case 'promoscan':
                        app.callApi({
                            url: 'promo/scan/?id=' + options.id + '&wecheck=' + options.wecheck,
                            success(res) {
                                that.setData({
                                    message: res.data.message,
                                    success: res.data.success
                                });
                            }
                        });
                        break;
                    case 'adduser':
                        app.callApi({
                            url: 'ticket/addUser/?id=' + options.id,
                            success(res) {
                                if (res.data.success) {
                                    app.showModal({
                                        title: "TICKET_SUCCESS",
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: 'MODAL_OK',
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/tickets/tickets'
                                            });
                                        }
                                    });
                                }
                                else {
                                    app.showModal({
                                        title: 'TICKET_ERROR',
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: "MODAL_OK",
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/tickets/tickets'
                                            });
                                        },
                                    });
                                }
                            }
                        });
                        break;
                    case 'adduserPromo':
                        app.callApi({
                            url: 'promo/addUser/?id=' + options.id,
                            success(res) {
                                if (res.data.success) {
                                    app.showModal({
                                        title: "TICKET_SUCCESS",
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: 'MODAL_OK',
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/promo/promos'
                                            });
                                        }
                                    });
                                }
                                else {
                                    app.showModal({
                                        title: 'MODAL_ERROR',
                                        content: res.data.message,
                                        showCancel: false,
                                        confirmText: "MODAL_OK",
                                        success() {
                                            app.navigate2({
                                                url: '/subpackage/promo/promos'
                                            });
                                        },
                                    });
                                }
                            }
                        });
                        break;
                    default:
                        break;
                }
            }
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
    onShareAppMessage() {
        return {
            title: "Scan",
            path: app.getPath()
        };
    }
});
