// componants/listing.js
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
                        wx.navigateTo({
                                url: '/pages/page/go?id=' + this.data.art.id,
                        })
                }
        }
})