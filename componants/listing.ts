// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/listing.js
var app = getApp()

Component({
        /**
         * Component properties
         */
        properties: {
                art: Object
        },

        /**
         * Component initial data
         */
        data: {

        },

        /**
         * Component methods
         */
        methods: {
                goTo() {
                        app.navigate2({
                                url: '/pages/page/go?id=' + this.data.art.id,
                        })
                }
        }
})