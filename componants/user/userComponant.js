var user = require('../../services/user.js')
var app = getApp()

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
            var that = this
            if (this.data.user.id > 0) {
                this.setData({
                    modalUser: true
                })
            }
            var q = wx.createSelectorQuery().in(that)
            q.select('#dialog-' + this.data.user.id).boundingClientRect()
            q.exec((restRect) => {
                console.log('r', restRect)
                if (restRect.length > 0) {
                    that.setData({
                        top: restRect[0].top - 16
                    })
                }
            })
        },
        hideModal() {
            this.setData({
                modalUser: false
            })
        },
        talk() {
            console.log('atal')
            var that = this
            user.getUser(userData => {
                var logged = (userData.account == 'registered') ? true : false
                if (logged) {
                    app.navigate2({
                        url: '/pages/messages/message?uid=' + that.data.user.id
                    })
                } else {
                    this.setData({
                        login: true
                    })
                }
            })
        },
        shop() {
            var that = this
            if (that.data.user.hasShop) {
                app.navigate2({
                    url: '/pages/account/shop?id=' + that.data.user.id
                })
            }
        },
        content() {
            app.navigate2({
                url: '/pages/account/content?content=content&id=' + this.data.user.id
            })
        }
    },
})