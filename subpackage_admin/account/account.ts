// Converted from JS to TS
// TODO: Add proper TypeScript types

// subpackage_admin/account/account.js
var user = require('../../services/userService')

var app = getApp()

Page({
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

    createAccount() {
        var that = this
        user.createAccount(function (userData) {
            wx.redirectTo({
                url: '/subpackage_admin/account/account'
            })
        })
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        var that = this
        var version = Math.floor((Math.random() * 100) + 1)
        that.setData({
            version: version
        })

        user.getUser(function (userData) {
            that.setData({
                user: userData
            })
            if (userData.name == 'nouser') {
                that.setData({
                    action: 'askPermission'
                })
            } else if (userData.account == 'noregistered') {
                that.setData({
                    code: userData.code,
                    action: 'Create account'
                })
            } else if (userData.account == 'registered') {
                that.setData({
                    action: 'Save'
                })

                user.userGetNbNotification(function (nb) {
                    that.setData({
                        notifications: nb.notification,
                        messages: nb.message,
                    })
                })
            }
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        var that = this
        user.userGetNbNotification(function (nb) {
            that.setData({
                notifications: nb.notification,
                messages: nb.message,
            })
        })
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() { }
})