// componants/classified.js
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
        art: {}
    },

    /**
     * Component methods
     */
    methods: {
        goToClassified: function(event) { // Article's details
            wx.navigateTo({
                url: '../classifieds/classified?id=' + event.currentTarget.dataset.id
            })
        },
    }
})