const {
    moderation
} = require('../../services/listingService.js')
var promoService = require('../../services/promoService.js')

Component({
    /**
     * Component properties
     */
    properties: {
        promo: Object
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
        delete() {
            promoService.del(this.data.promo.id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        moderation() {
            promoService.moderation(this.data.promo.id, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    app.refresh()
                }
            })
        },
        qrcode() {
            promoService.
        }
    }
})