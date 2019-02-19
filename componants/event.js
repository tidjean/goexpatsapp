// componants/event.js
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
        gotoEvent: function (event) {
            wx.navigateTo({
                url: '../events/event?id=' + event.currentTarget.dataset.id
            })
        },
    }
})