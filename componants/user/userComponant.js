// componants/userComponant.js
Component({
    /**
     * Component properties
     */
    properties: {
        user: Object,
    },

    /**
     * Component initial data
     */
    data: {
        modalUser: false
    },

    /**
     * Component methods
     */
    methods: {
        showModal() {
            this.setData({
                modalUser: true
            })
        },
        hideModal() {
            this.setData({
                modalUser: false
            })
        }
    },
})