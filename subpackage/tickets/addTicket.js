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
const listingService = __importStar(require("../../services/listingService"));
const app = getApp();
Page({
    /**
     * Page initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        ticket: {},
        date: '',
        ln: {},
        displayContent: false,
        showOAFollow: false,
        currentIndex: 0,
        user: {},
        timesearch: 0 // Initialize with a valid number
    },
    openCalendar(e) {
        var that = this;
        const ticket = that.data.ticket;
        const index = e.currentTarget.dataset.index;
        var defaultDate;
        if (typeof ticket.matrices[index].expire == 'undefined' || ticket.matrices[index].expire == '') {
            defaultDate = new Date().getTime();
        }
        else {
            defaultDate = new Date(ticket.matrices[index].expire).getTime();
        }
        that.setData({
            currentIndex: index,
            showCalendar: true,
            defaultDate
        });
    },
    onConfirmCalendar(e) {
        var that = this;
        var ticket = that.data.ticket;
        const index = that.data.currentIndex;
        const d1 = new Date(e.detail);
        const r = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate();
        ticket.matrices[index].expire = r;
        that.setData({
            showCalendar: false,
            ticket
        });
    },
    onClose() {
        this.setData({
            showCalendar: false
        });
    },
    inputChange(e) {
        var that = this;
        var field = e.currentTarget.dataset.field;
        var value = e.detail.value;
        var ticket = that.data.ticket;
        ticket[field] = value;
        that.setData({
            ticket
        });
    },
    onChangeMatrix(e) {
        var that = this;
        var field = e.currentTarget.dataset.field;
        var value = e.detail.value;
        var index = e.currentTarget.dataset.index;
        var ticket = that.data.ticket;
        ticket.matrices[index][field] = value;
        that.setData({
            ticket
        });
    },
    uniqSwitch(e) {
        var ticket = this.data.ticket;
        ticket.uniq = e.detail.value;
        this.setData({
            ticket
        });
    },
    addPicture() {
        var that = this;
        app.globalData.isChoosingImage = true;
        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false;
                var check = app.checkImageExtension(res.tempFilePaths[0]);
                if (check) {
                    var ticket = that.data.ticket;
                    ticket.image = res.tempFilePaths[0];
                    that.setData({
                        ticket
                    });
                }
                else {
                    app.showModal({
                        title: "MODAL_INCORRECT_FORMAT",
                        content: "MODAL_SELECT_IMAGE",
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    });
                }
            }
        });
    },
    showContent() {
        this.setData({
            displayContent: true
        });
    },
    search(e) {
        var that = this;
        var timesearch = Date.now();
        app.loading();
        that.setData({
            searching: true,
            timesearch
        });
        listingService.search(e.detail.value, results => {
            if (that.data.user.isAdmin || that.data.user.isCityManager) {
                var r = results['places'].concat(results['events']);
            }
            else {
                var r = results['events'];
            }
            that.setData({
                results: r,
                query: e.detail.value
            });
            if (this.data.timesearch == timesearch) {
                that.setData({
                    searching: false
                });
            }
            app.loading(false);
        });
    },
    selectListing(e) {
        var that = this;
        var ticket = that.data.ticket;
        ticket.event = e.currentTarget.dataset.val;
        that.setData({
            ticket,
            displayContent: false
        });
        userService.isFellowingOfficialAccountPlus(function (r) {
            if (!r) {
                that.setData({
                    showOAFollow: true
                });
            }
        });
    },
    createPlace() {
        wx.reLaunch({
            url: "/subpackage_admin/addListing/addListing?type=place"
        });
    },
    createEvent() {
        wx.reLaunch({
            url: "/subpackage_admin/addListing/addListing?type=event"
        });
    },
    formSubmit() {
        var that = this;
        var ticket = that.data.ticket;
        that.setData({
            calendar: false
        });
        var fields = [];
        if (ticket.image == '') {
            fields.push('image');
        }
        that.data.ticket.matrices.forEach(matrice => {
            if (matrice.title == '') {
                fields.push('title');
            }
            if (matrice.conditions == '') {
                fields.push('conditions');
            }
            if (typeof matrice.price === 'undefined' || matrice.price < 1) {
                fields.push('price');
            }
        });
        if (fields.length > 0) {
            app.ln(['MODAL_ERROR', "MODAL_INPUTS_FIELDS"], strs => {
                app.showModal({
                    title: strs[0],
                    content: strs[1],
                    confirmText: "MODAL_OK",
                    showCancel: false
                });
            }, [
                [],
                [fields.join(', ')]
            ]);
        }
        else if (ticket.quantity != -1 && ticket.quantity_user > ticket.quantity) {
            app.modalError("MODAL_QTY_CONNOT_SUP_TOTAL");
        }
        else {
            app.loading();
            if (typeof that.data.ticket.event != 'undefined' && typeof that.data.ticket.event.id != 'undefined') {
                ticket.related_entry = that.data.ticket.event.id;
            }
            if (typeof ticket.image == 'object') {
                ticket.image = ticket.image[0];
            }
            ticket.matrices.forEach((m, i) => {
                if (typeof m.expire == 'string') {
                    ticket.matrices[i].expire = m.expire.replace(/\//g, '-');
                }
            });
            ticketService.save(ticket, () => {
                wx.reLaunch({
                    url: '/subpackage/tickets/tickets'
                });
            });
        }
    },
    goExplication() {
        var urlApi = app.globalData.urlApi;
        var domane = encodeURIComponent(urlApi + '/ticket-explain');
        app.navigate2({
            url: '/pages/page/iframe?url=' + domane,
        });
    },
    goTAndC() {
        var urlApi = app.globalData.urlApi;
        var domane = encodeURIComponent(urlApi + '/tickets-terms');
        app.navigate2({
            url: '/pages/page/iframe?url=' + domane,
        });
    },
    delMatrix(e) {
        var index = e.currentTarget.dataset.index;
        //delete from the database
        if (this.data.ticket.matrices[index].id > 0) {
            ticketService.delMatrice(this.data.ticket.matrices[index].mid);
        }
        //delete from the UI
        delete this.data.ticket.matrices[index];
        this.setData({
            ticket: this.data.ticket
        });
        this.canDelMatriceFn();
    },
    canDelMatriceFn() {
        var c = 0;
        this.data.ticket.matrices.forEach(m => {
            if (m.status === true) {
                c++;
            }
        });
        this.setData({
            canDelMatrice: (c > 1)
        });
    },
    addMatrix() {
        var ticket = this.data.ticket;
        ticket.matrices.push({
            title: '',
            conditions: '',
            status: true,
            expire: '',
            mid: 0,
            id: 0,
        });
        this.setData({
            ticket
        });
        this.canDelMatriceFn();
    },
    onLoad(options) {
        var that = this;
        app.onLoad();
        //get the matrix information
        if (typeof options.id != 'undefined') {
            ticketService.get(Number(options.id), ticket => {
                //convert to boolean ticket.uniq from integer 0 or 1
                ticket.uniq = (ticket.uniq == 1);
                that.setData({
                    ticket,
                    event: ticket.event,
                    displayContent: false
                });
                this.canDelMatriceFn();
            });
        }
        else {
            var ticket = that.data.ticket;
            ticket.related_entry = options.lid ? Number(options.lid) : 0;
            ticket.matrices = [];
            that.setData({
                ticket
            });
            that.addMatrix();
        }
        userService.getUser(function (user) {
            if (user.account != 'registered') {
                app.loading(false);
                that.setData({
                    login: true
                });
            }
            else {
                that.setData({
                    user
                });
                if (!user.isAdmin && !user.isCityManager) {
                    userService.getContent(user.uid, resC => {
                        that.setData({
                            results: resC.entries.events
                        });
                    });
                }
            }
        });
        if (typeof options.lid != 'undefined') {
            var ticket = that.data.ticket;
            ticket.related_entry = options.lid ? Number(options.lid) : 0;
            listingService.get(options.lid ? Number(options.lid) : 0, obj => {
                ticket.event = obj;
                that.setData({
                    ticket,
                    displayContent: false
                });
            });
        }
        else {
            that.setData({
                displayContent: true
            });
        }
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
            title: "Add a ticket",
            path: app.getPath()
        };
    },
    onShareTimeline() {
        return {
            title: "Add a ticket",
            path: app.getPath()
        };
    }
});
