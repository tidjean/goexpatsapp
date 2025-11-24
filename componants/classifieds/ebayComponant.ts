// Converted from JS to TS
// TODO: Add proper TypeScript types
const user = require('../../services/userService')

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
                getApp<IAppOption>().navigate2({
                    url: '/pages/classifieds/classified?id=' + event.currentTarget.dataset.id
                })
            }
        },
    },
    ready() {
        const that = this
        user.getUser(userData => {
            let logged = (userData.account == 'registered') ? true : false
            that.setData({
                logged: logged
            })
        })
    }
})