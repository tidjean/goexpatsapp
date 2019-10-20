// componants/classified.js
Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        noaction: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        noaction: false
    },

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
    }
})