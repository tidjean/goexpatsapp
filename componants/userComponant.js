// componants/userComponant.js
Component({
    /**
     * Component properties
     */
    properties: {
        user: Object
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
        goUser() {
            wx.navigateTo({
                url: '/pages/account/profil?id=' + this.data.user.id
            })
        }
    }
})