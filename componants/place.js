// componants/place.js
Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        number: Number,
    },

    /**
     * Component initial data
     */
    data: {
        art:{},
        number:0
    },

    /**
     * Component methods
     */
    methods: {
        goto: function (event) {
            wx.navigateTo({
                url: '../places/place?id=' + event.currentTarget.dataset.id
            })
        },
    }
})
