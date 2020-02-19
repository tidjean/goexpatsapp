var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        display: Boolean,
        content: String,
        quit: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        display: true,
        content: "Please loggin to mange your content",
        quit: true
    },

    /**
     * Component methods
     */
    methods: {
        bindGetUserInfo: function(e) {
            var that = this
            app.loading()
            app.user = null
            if (e.detail.userInfo) {
                user.getUser(function(userData) {
                    user.createAccount()
                })
            } else {
                app.loading(false)
            }
        },
        onClose: function() {
            var that = this
            if (that.data.quit) {
                that.setData({
                    display:false
                })
            } else {
                wx.redirectTo({
                    url: '../index/index',
                })
            }
        }
    }
})