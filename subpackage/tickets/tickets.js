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
const ticketService = __importStar(require("../ticketService"));
const app = getApp();
Page({
    /**
     * 页面的初始数据
     */
    data: {
        tickets: [],
        expired: [],
        currentTab: 'tickets',
        amount: -1,
        load: true,
        login: false,
        urlApi: app.globalData.urlApi,
        displayMenu: false
    },
    history() {
        this.setData({
            currentTab: "history"
        });
    },
    scan() {
        ticketService.scan();
    },
    loggin() {
        var that = this;
        app.loading();
        app.callApi({
            url: 'ticket/getAll/',
            success(resT) {
                that.setData({
                    tickets: resT.data.obj
                });
                app.loading(false);
            },
            fail() {
                app.loading(false);
            },
        });
        app.callApi({
            url: 'ticket/getExpired/',
            success(resT) {
                that.setData({
                    expired: resT.data.obj,
                });
            },
        });
    },
    goAccount() {
        app.navigate2({
            url: '/subpackage_admin/account/account',
        });
    },
    showMenu() {
        this.setData({
            displayMenu: true
        });
    },
    onClose() {
        this.setData({
            displayMenu: false
        });
    },
    withdraw() {
        var that = this;
        userService.withdraw(() => {
            userService.getAmountMoney(amount => {
                that.setData({
                    amount
                });
            });
        });
    },
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad() {
        app.onLoad();
        var that = this;
        userService.getUser(function (userData) {
            that.setData({
                user: userData
            });
            if (userData.account != 'registered') {
                app.loading(false);
                that.setData({
                    login: true
                });
            }
            else {
                that.loggin();
                userService.getAmountMoney(amount => {
                    that.setData({
                        amount
                    });
                });
            }
        });
    },
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
        this.setData({
            load: false
        });
    },
    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        if (!this.data.load) {
            this.onLoad({
                currentTab: ""
            });
        }
    },
    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {
    },
    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {
    },
    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {
    },
    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {
    },
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        return {
            title: 'Wallet',
            path: app.getPath(),
        };
    },
    onShareTimeline() {
        return {
            title: 'Wallet',
            path: app.getPath(),
        };
    }
});
