// pages/account/account.js
var user = require('../../services/user.js')
import {
    $wuxNotification
} from '../../dist/index'

var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {},
        action: 'loading',
        id: '',
        edit: true,
        alias: '',
        urlApi: app.globalData.urlApi,
        imagePath: app.globalData.imagePath,
        version: 0,
        actionTab: 'notifications',
        notifications: []
    },
    chooseAvatar: function() {
        var that = this
        app.loading()

        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success: function(res) {
                var tempFilePaths = res.tempFilePaths
                wx.uploadFile({
                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=user&action=uploadImage&code=' + that.data.user.wechatId,
                    filePath: tempFilePaths[0],
                    name: 'file',
                    formData: {
                        'code': that.data.user.wechatId,
                    },
                    data: {
                        code: that.data.user.wechatId,
                    },
                    complete: function(res) {
                        wx.clearStorage();
                        wx.clearStorageSync();
                        wx.redirectTo({
                            url: '/pages/account/account',
                        })
                    }
                })
            },
            fail: function(res) {},
            complete: function(res) {
                app.loading(false)
            },
        })
    },
    formSubmit: function(e) {
        var that = this;
        app.loading()

        var that = this;

        var data = {
            id: that.data.user.uid,
            password: e.detail.value.password,
            email: e.detail.value.email,
            name: e.detail.value.name,
            username: e.detail.value.username,
            code: that.data.user.wechatId,
            img: that.data.img
        };

        app.callApi({
            url: 'object=user&action=save',
            method: 'POST',
            data: data,
            success: function(res) {
                app.loading(false)

                if (res.data.success == true) {
                    wx.showToast({
                        title: 'Saved!',
                        icon: 'success',
                        duration: 2000
                    })
                    user.login(function() {
                        wx.redirectTo({
                            url: '/pages/account/account'
                        })
                    });
                } else {
                    wx.showModal({
                        title: "Error",
                        content: res.data.message,
                        confirmText: "Ok",
                        showCancel: false
                    });
                }
            },
            fail: function() {
                wx.hideLoading();
            }
        });
    },

    showEditName: function() {
        if (this.data.edit) {
            wx.showModal({
                title: 'Change name',
                content: 'Choose your login wisely, it can’t be changed.',
                confirmText: 'Ok',
                showCancel: false
            })
            this.setData({
                edit: false
            })
        }
    },
    editName: function() {
        wx.showModal({
            title: "Sorry",
            content: "You cannot change login from the app, please contact the support if needed.",
            confirmText: "Ok",
            showCancel: false
        });
    },
    editLogin: function() {
        wx.showModal({
            title: "Sorry",
            content: "This is your unique and permanent ID, you can use this ID and password to login to " + app.globalData.urlApi,
            confirmText: "Ok",
            showCancel: false
        });
    },
    linkAccount: function(e) {
        var that = this;

        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        wx.showNavigationBarLoading();

        var data = {
            name: e.detail.value.name,
            jompas: e.detail.value.password,
            oid: that.data.user.code,
            img: that.data.user.img
        }

        app.callApi({
            url: 'object=user&action=link',
            data: data,
            method: 'POST',
            success: function(res) {
                if (res.data.success) {
                    wx.showModal({
                        title: 'Success!',
                        content: "You signed in!.",
                        confirmText: "Ok",
                        showCancel: false,
                        success: function() {
                            user.login(function() {
                                wx.redirectTo({
                                    url: '/pages/account/account'
                                })
                            });
                        }
                    })
                } else {
                    wx.showModal({
                        title: 'Error',
                        content: res.data.message,
                        showCancel: false,
                        confirmText: 'Ok',
                    })
                }
            },
            fail: function(res) {},
            complete: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },
    createAccount: function() {
        var that = this;
        user.createAccount(function(userData) {
            wx.redirectTo({
                url: '/pages/account/account'
            })
        })
    },
    bindGetUserInfo: function(e) {
        var that = this
        app.loading()
        app.user = null
        console.log(e)
        if (e.detail.userInfo) {
            user.getUser(function(userData) {
                if (userData.account == 'noregistered') {
                    that.createAccount()
                } else {
                    that.setData({
                        user: userData
                    });
                    app.callApi({
                        url: 'object=user&action=getContent',
                        success: function(res) {
                            var u = userData;
                            u.entries = res.data.obj.entries;
                            u.favorites = res.data.obj.favorites;
                            that.setData({
                                user: userData,
                                action: 'Save'
                            });
                            app.loading(false)
                        }
                    })
                }
            })
        } else {
            app.loading(false)
        }
    },
    arc: function(event) {
        var that = this;
        if (that.data.activeClass == event.currentTarget.dataset.arc) {
            that.setData({
                activeClass: '',
            })
        } else {
            that.setData({
                activeClass: event.currentTarget.dataset.arc,
            })
        }
    },
    onTabChange(e) {
        var that = this
        this.setData({
            actionTab: e.detail.key,
            activeClass: ''
        })
        if (e.detail.key == 'notifications') {
            app.callApi({
                url: 'object=user&action=viewNotification',
                success: (r) => {
                    app.user = null
                    user.getUser((userData) => {
                        that.setData({
                            user: userData
                        })
                    })
                }
            })
        }
    },
    goNotificaion(e) {
        wx.navigateTo({
            url: '../page/go?id=' + e.currentTarget.dataset.id,
            complete: (r) => console.log(r)
        })
    },
    subscribe() {
        wx.getSetting({
            withSubscriptions: true,
            success(res) {
                console.log('ll', res.subscriptionsSetting)

                if (typeof res.subscriptionsSetting == 'undefined' || typeof res.subscriptionsSetting.itemSettings == 'undefined' || 
                typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] == 'undefined' || 
                typeof res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] == 'undefined' || 
                res.subscriptionsSetting.itemSettings[app.globalData.subscription['accept']] != 'accept' || 
                res.subscriptionsSetting.itemSettings[app.globalData.subscription['reject']] != 'accept') {
                    wx.requestSubscribeMessage({
                        tmplIds: [
                            app.globalData.subscription['accept'],
                            app.globalData.subscription['reject']
                        ],
                        complete(res) {
                            console.log('s', res)
                        }
                    })
                }
            }
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        var version = Math.floor((Math.random() * 100) + 1);
        that.setData({
            version: version
        });

        app.callApi({
            url: 'object=user&action=viewNotification',
            success: (r) => {
                app.user = null
                user.getUser((userData) => {
                    that.data.user.notificationNb = userData.notificationNb
                    that.setData({
                        user: that.data.user
                    })
                })
            }
        })
        
        user.getUser(function(userData) {
            that.setData({
                user: userData
            });
            if (userData.nickName == 'nouser') {
                that.setData({
                    action: 'askPermission'
                });
            } else if (userData.account == 'noregistered') {
                that.setData({
                    code: userData.code,
                    action: 'Create account'
                });
            } else if (userData.account == 'registered') {
                that.setData({
                    action: 'Save'
                });
                app.loading();

                //ask to change the login and email
                // if (userData.forceEmail) {
                //     var closeNotification = $wuxNotification().show({
                //         title: 'Missing information',
                //         text: 'Your informations are not complete, please enter them!!!',
                //         duration: 60000,
                //         onClick(data) {
                //             closeNotification();
                //         },
                //     })
                // }

                app.callApi({
                    url: 'object=user&action=getContent',
                    success: function(res) {
                        var content = {};
                        content.entries = res.data.obj.entries;
                        content.favorites = res.data.obj.favorites;
                        that.setData({
                            content
                        });
                        app.loading(false);
                    }
                })

                app.callApi({
                    url: 'object=user&action=getNotification',
                    success: function(res) {
                        that.setData({
                            notifications: res.data.obj
                        });
                    }
                })
            }
        });
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {}
})