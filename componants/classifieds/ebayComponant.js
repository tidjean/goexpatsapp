// componants/ebayComponant.js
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
                goToClassified: function(event) { // Article's details
                        if (!this.data.noaction) {
                                wx.navigateTo({
                                        url: '../classifieds/classified?id=' + event.currentTarget.dataset.id
                                })
                        }
                },
                showDescription() {

                }
        }
})