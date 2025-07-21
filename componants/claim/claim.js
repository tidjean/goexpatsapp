// Converted from JS to TS
// TODO: Add proper TypeScript types
var user = require('../../services/userService');
var listingService = require('../../services/listingService.js');
Component({
    /**
     * Component properties
     */
    properties: {
        lid: Number,
    },
    /**
     * Component initial data
     */
    data: {
        lid: 0,
        showModal: false,
        login: false,
        text: '',
        ln: {
            CLAIM_WRITE_CONTACT_RAISON: "CLAIM_WRITE_CONTACT_RAISON"
        }
    },
    /**
     * Component methods
     */
    methods: {
        hideModal() {
            this.setData({
                showModal: false
            });
        },
        showClaim() {
            var that = this;
            user.getUser(function (userData) {
                if (userData.uid < 2) {
                    that.setData({
                        login: true
                    });
                }
                else {
                    that.setData({
                        showModal: true
                    });
                }
            });
        },
        tapText(e) {
            this.setData({
                text: e.detail.value
            });
        },
        claim() {
            var that = this;
            if (that.data.text == '') {
                var app = getApp();
                app.showModal({
                    confirmText: "MODAL_OK",
                    content: 'MODAL_WRITE_CONTACT_TO_CLAIM',
                    showCancel: true,
                    title: "MODAL_ERROR"
                });
            }
            else {
                listingService.claim(that.data.lid, that.data.text);
                that.setData({
                    showModal: false
                });
            }
        }
    },
    ready() {
        var that = this;
        var l = require("../../services/languageService.js");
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
});
