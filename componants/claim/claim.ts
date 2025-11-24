// Converted from JS to TS
// TODO: Add proper TypeScript types
const user = require('../../services/userService')
const listingService = require('../../services/listingService.js')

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
            })
        },
        showClaim() {
            const that = this
            user.getUser(function (userData) {
                if (userData.uid < 2) {
                    that.setData({
                        login: true
                    })
                } else {
                    that.setData({
                        showModal: true
                    })
                }
            })
        },
        tapText(e) {
            this.setData({
                text: e.detail.value
            })
        },
        claim() {
            const that = this
            if (that.data.text == '') {
                let app = getApp()
                app.showModal({
                    confirmText: "MODAL_OK",
                    content: 'MODAL_WRITE_CONTACT_TO_CLAIM',
                    showCancel: true,
                    title: "MODAL_ERROR"
                })
            } else {
                listingService.claim(that.data.lid, that.data.text)
                that.setData({
                    showModal: false
                })
            }
        }
    },
    ready() {
        const that = this
        let l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                let ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
            })
        })
    }
})