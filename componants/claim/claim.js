var user = require('../../services/user.js')
var listingService = require('../../services/listingService.js')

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
        text: ''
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
            var that = this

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
            console.log(this.data.text)
        },
        claim() {
            var that = this

            if (that.data.text = '') {
                wx.showModal({
                    confirmText: 'Ok',
                    content: 'Please write your contact and the raisons why do you claim.',
                    showCancel: true,
                    title: 'Error'
                })
            } else {
                listingService.claim(that.data.lid, that.data.text)
                that.setData({
                    showModal: false
                })
            }
        }
    }
})