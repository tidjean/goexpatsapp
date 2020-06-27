// pages/account/account.js
var user = require('../../services/user.js')

import {
    $wuxNotification
} from '../../dist/index'

var app = getApp()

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
        version: 0,
        actionTab: 'notifications',
        notifications: []
    },

    createAccount: function () {
        var that = this;
        user.createAccount(function (userData) {
            wx.redirectTo({
                url: '/pages/account/account'
            })
        })
    },
    // bindGetUserInfo: function (e) {
    //     var that = this
    //     app.loading()
    //     app.user = null
    //     console.log(e)
    //     if (e.detail.userInfo) {
    //         user.getUser(function (userData) {
    //             if (userData.account == 'noregistered') {
    //                 that.createAccount()
    //             } else {
    //                 that.setData({
    //                     user: userData
    //                 });
    //             }
    //         })
    //     } else {
    //         app.loading(false)
    //     }
    // },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this;
        var version = Math.floor((Math.random() * 100) + 1);
        that.setData({
            version: version
        });

        user.getUser(function (userData) {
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

                user.userGetNbNotification(function (nb)  {
                    that.setData({
                        notifications: nb.notification,
                        messages: nb.message,
                    })
                })
            }
        });
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {
        var that = this
        user.userGetNbNotification(function (nb)  {
            that.setData({
                notifications: nb.notification,
                messages: nb.message,
            })
        })
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {}
})