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
            type: Boolean,
            default: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        canIUseGetUserProfile: false,
        showModal: false,
        nickname: '',
        step: 1,
        avatarUrl: ''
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
                        userService.showMikeModal()
                    } else {
                        that.setData({
                            showModal: true
                        })
                    }
                })
            }
        }
    },
    methods: {
        getUserProfile() {
            wx.getUserProfile({
                desc: 'User infos',
                success(d) {
                    var user = wx.getStorageSync('user') || null
                    var code = user.code

                    wx.setStorageSync('user', null)
                    userService.login(function (userData) {
                        d.userInfo.code = code
                        if (userData == null || userData.account != 'registered') {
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
            var that = this
            if (this.data.quit) {
                wx.removeStorageSync('user')
                var pages = getCurrentPages()
                if (pages.length > 1) {
                    wx.navigateBack({
                        delta: 1,
                        success() {
                            if (that.data.step == 2) {
                                user.login(app.refresh())
                            }
                        }
                    })
                } else {
                    wx.reLaunch({
                        url: '/pages/index/index',
                        success() {
                            if (that.data.step == 2) {
                                user.login(app.refresh())
                            }
                        }
                    })
                }
            } else {
                this.setData({
                    showModal: false
                })
                if (that.data.step == 2) {
                    user.login(app.refresh())
                }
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
        },
        createProfile() {
            var that = this
            console.log(this.data)
            if (this.data.nickname == '') {
                wx.showModal({
                    confirmText: 'OK',
                    content: 'LOGIN_ENTER_NICKNAME_MODAL',
                    showCancel: false,
                    title: 'ERROR_NO_NICKNAME'
                })
            } else {
                app.loading()
                var user = wx.getStorageSync('user') || null
                var code = user.code

                wx.setStorageSync('user', null)
                var d = {
                    nickName: that.data.nickname,
                    avatarUrl: '',
                    code
                }
                userService.createAccount(d)
                that.setData({
                    step: 2
                })
                app.loading(false)
            }
        },
        changeNickname(e) {
            let nickname = e.detail.value
            console.log(e)
            this.setData({
                nickname
            })
        },
        onChooseAvatar(e) {
            userService.saveAvatar(e.detail.avatarUrl)
        }
    },
    ready() {
        //get the strings
        var lnList = wx.getStorageSync('ln')
        if (wx.getUserProfile) {
            this.setData({
                canIUseGetUserProfile: true
            })
        }
        let infos = wx.getSystemInfoSync()
        var re = new RegExp(/\./g, 'g');
        this.setData({
            SDKVersion: infos.SDKVersion.replace(re, ''),
            lnList
        })
    }
})