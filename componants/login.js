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
            this.setData({
                nickname
            })
        },
        onChooseAvatar() {
            var user = wx.getStorageSync('user') || null
            userService.saveAvatar(user.wechatId)
        }
    },
    ready() {
        //get the strings
        var lnList = wx.getStorageSync('ln')
        this.setData({
            lnList
        })
    }
})