var user = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        display: Boolean,
        content: {
            type: String
        },
        quit: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        display: true,
        content: "LOGIN_LOGINMANAGEYOURCONTENT",
        canIUseGetUserProfile: false,
    },

    /**
     * Component methods
     */
    observers: {
        // 'content': function (key) {
        //     var that = this
        //     var app = getApp()
        //     app.ln(key, str => {
        //         that.setData({
        //             contentD: str,
        //             notLogged:"LOGIN_NOT_LOGGED"
        //         })
        //     })
        // },
    },
    methods: {
        getUserProfile() {
            wx.getUserProfile({
                desc: 'User infos',
                success(d) {
                    console.log(d)
                    user.getUser(function (userData) {
                        d.userInfo.code = userData.code
                        user.createAccount(d.userInfo)
                    })
                },
                fail(d) {
                    console.log('error', d)
                },
                complete(d) {
                    console.log('error', d)
                }
            })
        },
        bindGetUserInfo: function (e) {
            app.loading()
            console.log('nooo')
            app.user = null
            if (e.detail.userInfo) {
                user.getUser(function (userData) {
                    if (userData.account == 'noregistered') {
                        e.detail.userInfo.code = userData.code
                        user.createAccount(e.detail.userInfo)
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
        },
        translate(key = this.data.content) {
            var app = getApp()
            var str = app.ln(key)

            if (str == null) {
                setTimeout(() => {
                    this.translate(key)
                }, 500);
            }
            this.setData({
                contentD: str
            })
        }
    },
    ready() {
        if (wx.getUserProfile) {
            this.setData({
                canIUseGetUserProfile: true
            })
        }
    }
})