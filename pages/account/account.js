// pages/account/account.js
var user = require('../../services/user.js');
import {
    $wuxNotification
} from '../../dist/index';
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
        actionTab: 'profile'
    },
    chooseAvatar: function() {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        wx.chooseImage({
            count: 1,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success: function(res) {
                var tempFilePaths = res.tempFilePaths
                wx.uploadFile({
                    url: app.globalData.urlApi + 'api.php?object=user&action=uploadImage&code=' + that.data.user.wechatId,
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
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },
    formSubmit: function(e) {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();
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

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=user&action=save',
            method: 'POST',
            data: data,
            success: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                if (res.data.success == true) {
                    wx.showToast({
                        title: 'Saved!',
                        icon: 'success',
                        duration: 2000
                    });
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

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=user&action=link',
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
        var data = {
            code: that.data.user.code,
            alias: that.data.user.nickName,
            img: that.data.user.avatarUrl
        };
        wx.showLoading({
            title: 'Loading...',
            mask: true,
        });
        wx.showNavigationBarLoading();
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=user&action=create',
            method: 'POST',
            data: data,
            success: function(res) {
                app.loading(false);
                if (res.data.success == true) {
                    wx.showToast({
                        title: 'Success!',
                        icon: 'success',
                        duration: 2000,
                        success: function() {
                            user.login(function() {
                                wx.redirectTo({
                                    url: '/pages/account/account'
                                })
                            });
                        }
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
                app.loading(false);
            }
        })
    },
    bindGetUserInfo: function(e) {
        var that = this;
        app.loading();
        if (e.detail.userInfo) {
            user.login(function(userData) {
                if (userData.account == 'noregistered') {
                    that.createAccount();
                } else {
                    that.setData({
                        user: userData
                    });
                    app.callApi({
                        url: app.globalData.urlApi + 'api.php?object=user&action=getContent',
                        success: function (res) {
                            var u = userData;
                            u.entries = res.data.obj.entries;
                            u.favorites = res.data.obj.favorites;
                            that.setData({
                                user: userData,
                                action: 'Save'
                            });
                            app.loading(false);
                        }
                    })
                }
            })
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
        this.setData({
            actionTab: e.detail.key,
            activeClass: ''
        })
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        var version = Math.floor((Math.random() * 100) + 1);
        that.setData({
            version: version
        });
        app.loading(false);

        user.getUser(function(userData) {
            that.setData({
                user: userData
            });
            console.log(userData.acount)
            if (userData.nickName == 'nouser') {
                that.setData({
                    action: 'askPermission'
                });
            } else if (userData.account == 'noregistered') {
                console.log('asdfa');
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
                if (userData.forceEmail) {
                    var closeNotification = $wuxNotification().show({
                        // image: 'http://cdn.skyvow.cn/logo.png',
                        title: 'Missing information',
                        text: 'Your informations are not complete, please enter them!!!',
                        duration: 60000,
                        onClick(data) {
                            closeNotification();
                        },
                    })
                }

                app.callApi({
                    url: app.globalData.urlApi + 'api.php?object=user&action=getContent',
                    success: function(res) {
                        var u = that.data.user;
                        u.entries = res.data.obj.entries;
                        u.favorites = res.data.obj.favorites;
                        that.setData({
                            user: userData
                        });
                        app.loading(false);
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