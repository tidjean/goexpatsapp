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
const l = __importStar(require("../services/languageService"));
let app = getApp();
Component({
    /**
     * 组件的属性列表
     */
    properties: {
        showModalModeration: {
            type: Boolean,
            default: false
        },
        market: {
            type: Boolean,
            default: false
        },
    },
    /**
     * 组件的初始数据
     */
    data: {
        display: 0,
        lastTouch: 0,
        offset: -1000,
        height: 0,
        animeTop: false,
        position: 'down',
        submenuH: 0,
        accountImg: '',
        animationData: {},
        isAdmin: false,
        connected: '',
        showAccountPopup: false,
        login: false,
        login2: false,
        support: app.globalData.support,
        uid: 0,
        dev: false,
        defaultOffset: 0,
        //circle menu
        isPopping: false,
        animPlace: {},
        animTicket: {},
        animEvent: {},
        animClassified: {},
        animReview: {},
        animSell: {},
        animBg: {},
        //language
        ln: {}
    },
    /**
     * 组件的方法列表
     */
    methods: {
        goGroup() {
            var api = wx.getStorageSync('api');
            wx.redirectTo({
                url: '/pages/page/iframe?url=' + encodeURIComponent(app.globalData.urlApi + '/wechat-groups-' + api.api),
            });
        },
        goPlaces() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/places/places'
            });
        },
        goEvents() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/events/events'
            });
        },
        goReviews() {
            this.openClose();
            wx.redirectTo({
                url: '/subpackage/reviews/reviews'
            });
        },
        goAddListing() {
            userService.getUser(userData => {
                if (userData.account == 'blacklisted') {
                    userService.showMikeModal();
                }
                else {
                    this.setData({
                        displayAdd: true
                    });
                }
            });
        },
        goJobs() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=job-offer'
            });
        },
        goPersonales() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=friendship-language-sports-partner'
            });
        },
        goRoomate() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=roomate'
            });
        },
        goJobSeeker() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/classifieds/classifieds?type=looking-for-a-job'
            });
        },
        goInquiries() {
            this.openClose();
            wx.redirectTo({
                url: '/pages/inquiries/inquiries'
            });
        },
        goMyaccount() {
            var that = this;
            userService.getUser(userData => {
                if (userData.account == 'registered') {
                    that.setData({
                        showAccountPopup: !this.data.showAccountPopup
                    });
                }
                else {
                    that.setData({
                        login: true
                    });
                }
            });
        },
        refreshAccount() {
            var that = this;
            wx.setStorageSync('user', null);
            that.setData({
                userLoading: true
            });
            userService.login(userData => {
                that.setData({
                    userLoading: false
                });
                if (userData.account == 'blacklisted') {
                    userService.showMikeModal();
                }
                else if (userData.uid > 1) {
                }
                else {
                    that.setData({
                        login: true
                    });
                }
            });
        },
        search(event) {
            this.openClose();
            wx.redirectTo({
                url: '/subpackage/search/search?q=' + event.detail.value,
            });
        },
        slide(e) {
            var that = this;
            if (!that.data.animeTop) {
                if (that.data.lastTouch == 0) {
                    that.setData({
                        lastTouch: e.touches[0].clientY
                    });
                }
                else {
                    var diffY = this.data.offset - (this.data.lastTouch - e.touches[0].clientY);
                    if (diffY <= that.data.height && diffY >= that.data.height - 155) {
                        this.setData({
                            lastTouch: e.touches[0].clientY,
                            offset: diffY
                        });
                    }
                }
            }
            //first scroll
            if (that.data.defaultOffset == 0) {
                that.setData({
                    defaultOffset: e.touches[0].clientY
                });
            }
        },
        scrollToTop() {
            var that = this;
            var a = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-in-out',
                delay: 0,
            });
            a.top(that.data.height - that.data.submenuH).step();
            that.setData({
                animationData: a.export(),
                position: 'top'
            });
        },
        scrollToBottom() {
            var that = this;
            var a = wx.createAnimation({
                duration: 400,
                timingFunction: 'ease-in-out',
                delay: 0,
            });
            a.top(that.data.height).step();
            that.setData({
                animationData: a.export(),
                position: 'down'
            });
        },
        openClose() {
            if (this.data.position == 'top') {
                this.scrollToBottom();
            }
            else {
                this.scrollToTop();
            }
        },
        closePop() {
            this.setData({
                displayAdd: false,
                showAccountPopup: false,
                showModalModeration: false
            });
        },
        openModeration() {
            this.setData({
                showModalModeration: true
            });
        },
        showLogin() {
            this.setData({
                login2: true
            });
        },
        clearCache() {
            var data = {
                object: 'content',
                action: 'clear_cache',
                fnExec() {
                    wx.showToast({
                        title: 'Success',
                    });
                }
            };
            app.apiCall(data);
        },
        clearlanguage() {
            wx.removeStorageSync('ln');
            wx.removeStorageSync('ln_hash');
            wx.removeStorageSync('language');
            app.refresh();
        }
    },
    ready() {
        var that = this;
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
        var url = app.globalData.mediasUrl + 'profile/anonymous.png';
        that.setData({
            accountImg: url,
            offset: -1000,
            height: 0,
            submenuH: 0
        });
        app.ln('COMMON_OK', () => {
            wx.getSystemInfo({
                success(res) {
                    var q = wx.createSelectorQuery().in(that);
                    q.select('#fixBMenu').boundingClientRect().in(that);
                    q.exec((restRect) => {
                        if (restRect.length > 0 && restRect[0] != null) {
                            var h1 = restRect[0].height;
                            var q = wx.createSelectorQuery().in(that);
                            q.select('#mainmenu').boundingClientRect();
                            q.select('#submenu').boundingClientRect();
                            q.exec((restRect) => {
                                var diff = restRect[0].height + h1;
                                that.setData({
                                    offset: res.windowHeight - diff,
                                    height: res.windowHeight - diff,
                                    submenuH: restRect[1].height
                                });
                                that.scrollToBottom();
                            });
                        }
                    });
                },
            });
            userService.getUser(userData => {
                if (userData.account == 'registered') {
                    var url = userData.userImg;
                    var connected = 'connected';
                    that.setData({
                        isAdmin: userData.isAdmin,
                        isOwner: userData.isOwner,
                        hasBanner: userData.hasBanner,
                        accountImg: url,
                        uid: userData.uid,
                        userName: userData.name,
                        connected,
                    });
                }
                userService.userGetNbNotification(function (nb) {
                    var moderation = [];
                    if (nb.moderation && typeof nb.moderation == 'object') {
                        Object.keys(nb.moderation).map(key => {
                            moderation.push({
                                db: key,
                                nb: nb.moderation[key]
                            });
                        });
                    }
                    that.setData({
                        nbNotic: (parseInt(nb.notification) || 0) + (parseInt(nb.message) || 0) + (parseInt(nb.stuff) || 0),
                        nbMessage: parseInt(nb.message) || 0,
                        nbStuff: parseInt(nb.stuff) || 0,
                        nbNotification: parseInt(nb.notification) || 0,
                        nbmoderationBanner: parseInt(nb.moderationBanner) || 0,
                        nbBanner: parseInt(nb.banner) || 0,
                        nbModerationTotal: parseInt(nb.moderationTotal) || 0,
                        nbArticle: nb.articles || 0,
                        moderation
                    });
                    var pages = getCurrentPages();
                    var page = pages[pages.length - 1];
                    if (page.route == 'pages/index/index') {
                        page.setData({
                            nbTickets: nb.tickets || 0
                        });
                    }
                });
            });
        });
        //animation loading account menu
        var a = wx.createAnimation({
            duration: 4000,
            timingFunction: 'ease-in-out',
            delay: 0,
        });
        a.rotate(90000);
    }
});
