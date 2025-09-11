import * as userService from '../../services/userService'
let app = getApp<IAppOption>()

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
        userImg: '',
        accept: false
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
        onClose() {
            let app = getApp<IAppOption>()
            var that = this
            if (this.data.quit) {
                wx.removeStorageSync('user')
                var pages = getCurrentPages()
                if (pages.length > 1) {
                    wx.navigateBack({
                        delta: 1,
                        success() {
                            if (that.data.step == 2) {
                                userService.login()
                            }
                        }
                    })
                } else {
                    wx.reLaunch({
                        url: '/pages/index/index',
                        success() {
                            if (that.data.step == 2) {
                                userService.login()
                            }
                        }
                    })
                }
            } else {
                this.setData({
                    showModal: false
                })
                if (that.data.step == 2) {
                    userService.login()
                }
            }
        },
        goTAndC() {
            //             // wx.openPrivacyContract({}) // This API may not be available in all versions
            console.log('Privacy contract requested') // This API may not be available in all versions
            console.log('Privacy contract requested')
        },
        getUserInfo(e) {
            // 不推荐使用getUserInfo获取用户信息，预计自2021年4月13日起，getUserInfo将不再弹出弹窗，并直接返回匿名的用户个人信息
            this.setData({
                userInfo: e.detail.userInfo,
                hasUserInfo: true
            })
            wx.authorize({
                scope: 'scope.userInfo',
                success: function () {
                    // Maintenant essayez wx.login()
                    console.log('Authorization granted, proceeding to login');
                    this.createProfile();
                },
                fail: function () {
                    // L'utilisateur a refusé, guidez-le
                    wx.showModal({
                        title: 'Autorisation requise',
                        content: 'Veuillez autoriser l\'accès pour continuer',
                        success: function (res) {
                            if (res.confirm) {
                                wx.openSetting(); // Ouvre les paramètres
                            }
                        }
                    });
                }
            });
            console.log('User info obtained:', e.detail.userInfo);
        },
        createProfile() {

            var that = this
            if (that.data.accept == false) {
                app.showModal({
                    confirmText: 'OK',
                    content: 'LOGIN_ACCEPT_TERMS_MODAL',
                    showCancel: false,
                    title: 'ERROR_TERMS'
                })
                return
            } else {
                if (this.data.nickname == '') {
                    app.showModal({
                        confirmText: 'OK',
                        content: 'LOGIN_ENTER_NICKNAME_MODAL',
                        showCancel: false,
                        title: 'ERROR_NO_NICKNAME'
                    })
                } else {
                    app.loading()
                    var user = wx.getStorageSync('user') || null
                    var code = user ? user.code : null

                    wx.setStorageSync('user', null)
                    var d = <User>{
                        name: that.data.nickname,
                        userImg: '',
                        code
                    }
                    userService.createAccount(d)
                    // that.setData({
                    //     step: 2
                    // })
                    app.loading(false)
                }
            }
        },
        changeNickname(e: WechatMiniprogram.Input) {
            let nickname = e.detail.value
            this.setData({
                nickname
            })
        },
        onChooseAvatar() {
            var user = wx.getStorageSync('user') || null
            if (user && user.wechatId) {
                userService.saveAvatar(user.wechatId)
            }
        },
        acceptTerms(e: WechatMiniprogram.CheckboxGroupChange) {
            this.setData({
                accept: (e.detail.value[0] == 'true') ? true : false
            })
        },
    },
    ready() {
        //get the strings
        var lnList = wx.getStorageSync('ln')
        this.setData({
            lnList
        })
    }
})