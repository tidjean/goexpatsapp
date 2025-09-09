// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/ticketCom.js
var user = require('../../services/userService')

Component({
    /**
     * Component properties
     */
    properties: {
        ticket: {
            type: Object,
            value: {}
        },
        home: {
            type: Boolean,
            value: false
        }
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
        goTicket() {
            var that = this
            if (that.data.ticket.id > 0) {
                getApp<IAppOption>().navigate2({
                    url: '/subpackage/tickets/ticket?id=' + that.data.ticket.id,
                })
            }
        }
    }
})