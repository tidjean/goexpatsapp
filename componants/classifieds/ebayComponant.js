var classifiedService = require('../../services/classifiedService.js')
var user = require('../../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        art: {
            type: Object,
            value: {}
        },
        sclass: {
            type: String,
            value: "p5"
        }
    },

    /**
     * Component initial data
     */
    data: {
        modalDesc: false
    },

    /**
     * Component methods
     */
    methods: {
        goToClassified: function (event) { // Article's details
            if (!this.data.noaction) {
                app.navigate2({
                    url: '/pages/classifieds/classified?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showDescription() {
            this.setData({
                modalDesc: true
            })
        },
        hideModal() {
            this.setData({
                modalDesc: false
            })
        },
        sold() {
            classifiedService.sold(this.data.art.id, this.data.art.isCharity, res => {
                app.refresh()
            })
        },
        buy() {
            this.hideModal()
            classifiedService.buy(this.data.art.id)
        },
        noTalk() {
            this.hideModal()
            this.setData({
                login: true
            })
        }
    },
    ready: function () {
        var that = this
        user.getUser(userData => {
            var logged = (userData.account == 'registered') ? true : false
            that.setData({
                logged: logged
            })
        })
    }
})