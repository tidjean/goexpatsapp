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
        content: "Please loggin to mange your content"
    },

    /**
     * Component methods
     */
    methods: {
        bindGetUserInfo: function (e) {
            var that = this
            app.loading()
            app.user = null
            if (e.detail.userInfo) {
                user.getUser(function (userData) {
                    if (userData.account == 'noregistered') {
                        user.createAccount()
                    } else {
                        var page = getCurrentPages()[getCurrentPages().length - 1]
                        var url = '/' + page.route + '?'
                        for (var o in page.options) {
                            url += o + '=' + page.options[o] + '&'
                        }

                        wx.redirectTo({
                            url,
                        })
                    }
                })
            } else {
                app.loading(false)
            }
        },
        onClose: function () {
            if (!this.data.quit) {
                var pages = getCurrentPages()
                if (pages.length > 1) {
                    wx.navigateBack({
                        delta: 1,
                    })
                } else {
                    wx.reLaunch({
                        url: '/pages/index/index',
                    })
                }
            } else {
                this.setData({
                    display: false
                })
            }
        },
        goTAndC() {
            var domaine = app.globalData.subDomain
            app.navigate2({
                url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/terms-and-conditions',
            })
        }
    }
})