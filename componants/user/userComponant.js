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
            if (this.data.user.id > 0) {
                this.setData({
                    modalUser: true
                })
            }
        },
        hideModal() {
            this.setData({
                modalUser: false
            })
        }
    },
})