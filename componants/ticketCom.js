// componants/ticketCom.js
var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        ticket: Object,
        home: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        login: false
    },

    /**
     * Component methods
     */
    methods: {
        goTicket: function () {
            var that = this
            if (that.data.ticket.id > 0) {
                app.navigate2({
                    url: '/subpackage/tickets/ticket?id=' + that.data.ticket.id,
                })
            }
        }
    }
})