var user = require('../../services/user.js')

Component({
    /**
     * Component properties
     */
    properties: {
        user: Object,
    },

    /**
     * Component initial data
     */
    data: {
        login: false,
        logged: false
    },

    /**
     * Component methods
     */
    methods: {
        talkNotAllowed() {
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
                canTalk: logged
            })
        })
    }
})