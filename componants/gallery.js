var app = getApp()
var userService = require('../services/user.js')

Component({
    /**
     * Component properties
     */
    properties: {
        gal: {
            type: Object,
            observer: 'changeGal'
        },
        title: String,
        media: {
            type: String,
            value: '',
            observer: 'changeImg'
        },
        exemple: {
            type: Boolean,
            value: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        gal: {}
    },

    /**
     * Component methods
     */
    methods: {
        goTo: function (event) {
            var that = this

            var pages = getCurrentPages()
            that.data.gal.url = pages[pages.length - 1].route

            app.callApi({
                url: 'object=gallery&action=clicked',
                method: "POST",
                data: that.data.gal
            })

            if (this.data.gal.appid) {
                var p = {
                    appId: this.data.gal.appid,
                }
                if (this.data.gal.link != '' && this.data.gal.link != null) {
                    p.path = this.data.gal.link
                }
                wx.navigateToMiniProgram(p)
            } else {
                console.log(this.data.gal.link)
                app.navigate2({
                    url: this.data.gal.link
                })
            }
        },
        changeImg(v) {
            var that = this
            that.data.gal.media = v
            that.setData({
                gal: that.data.gal
            })
        },
        changeGal(v) {
            var that = this
            that.data.gal = v
            that.setData({
                gal: that.data.gal
            })
        },
        adminGal() {
            var that = this
            userService.getUser(userData => {
                if (userData.is_admin) {
                    app.navigate2({
                        url: "/subpackage/banners/banner?id=" + that.data.gal.id
                    })
                }
            })
        },
        contactSupport() {
            var messageService = require('../services/messageService.js')
            messageService.sendMessage(app.globalData.support, "Hello, I would like to create a ad campain.", () => {
                app.navigate2({
                    url: '/pages/messages/message?uid=' + app.globalData.support
                })
            })

        },
    },
    ready: function () {
        var app = getApp()
        var that = this
        if (!that.data.exemple) {
            var pages = getCurrentPages()
            var url = pages[pages.length - 1].route

            app.callApi({
                url: 'object=gallery&action=get&url=' + url,
                success: function (res) {
                    that.setData({
                        gal: res.data.obj
                    })
                }
            })
        } else {
            // var gal = {
            //     title: that.data.title,
            //     media: that.data.media
            // }
            // console.log('gal,', gal)
            // that.setData({
            //     gal
            // })
        }
    }
})