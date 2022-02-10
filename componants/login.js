var userService = require('../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        display: {
            type: Boolean,
            // observer: displayObserver
        },
        content: {
            type: String
        },
        quit: {
            type:Boolean,
            default: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        content: "LOGIN_LOGINMANAGEYOURCONTENT",
        canIUseGetUserProfile: false,
        showModal: false
    },

    /**
     * Component methods
     */
    observers: {
        display(key) {
            if (key) {
                var that = this
                userService.getUser(userData => {
                    if (userData.account == 'blacklisted') {
                        that.setData({
                            showModal: false
                        })
                        app.showModal({
                            confirmText: 'MODAL_OK',
                            content: 'MODAL_ACCOUNT_BLACLISTED',
                            showCancel: false,
                            title: 'MODAL_ERROR',
                            success: () => {
                                wx.previewImage({
                                    urls: [app.globalData.urlApi + 'components/com_goexpatsapi/dist/pictures/mike_' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api + '.png'],
                                    complete(){
                                        that.onClose()
                                    }
                                })
                            },
                        })
                    } else {
                        that.setData({
                            showModal: true
                        })
                    }
                })
            }
        }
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
            console.log('11111')
            wx.getUserProfile({
                desc: 'User infos',
                success(d) {
                    var user = wx.getStorageSync('user') || null
                    var code = user.code

                    wx.setStorageSync('user', null)
                    userService.login(function (userData) {
                        console.log('+++++++++', userData, d)
                        d.userInfo.code = code
                        if (userData == null || userData.account != 'registered'){
                            userService.createAccount(d.userInfo)
                        }
                    })
                },
            })
        },
        bindGetUserInfo: function (e) {
            app.loading()

            wx.setStorageSync('user', null)

            if (e.detail.userInfo) {
                userService.getUser(function (userData) {
                    if (userData.account == 'noregistered') {
                        e.detail.userInfo.code = userData.code
                        userService.createAccount(e.detail.userInfo)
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
            if (this.data.quit) {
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
                    showModal: false
                })
            }
        },
        goTAndC() {
            var urlApi = app.globalData.urlApi
            wx.redirectTo({
                url: '/pages/page/iframe?url=' + urlApi + '/terms-and-conditions',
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