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
    data: {},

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