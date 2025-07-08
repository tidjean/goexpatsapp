// Converted from JS to TS
// TODO: Add proper TypeScript types

var user = require('../../services/userService')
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
    data: {},

    /**
     * Component methods
     */
    methods: {
        goToClassified(event) { // Article's details
            if (!this.data.noaction) {
                app.navigate2({
                    url: '/pages/classifieds/classified?id=' + event.currentTarget.dataset.id
                })
            }
        },
    },
    ready() {
        var that = this
        user.getUser(userData => {
            var logged = (userData.account == 'registered') ? true : false
            that.setData({
                logged: logged
            })
        })
    }
})