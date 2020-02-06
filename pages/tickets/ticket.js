// pages/tickets/ticket.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        ticket: {
            id: 11,
            name: 'ticket1',
            status: 'Expired',
            nb_use: '1',
            isAdmin: false
        }
    },
    showQr: function() {
        var that = this;
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: [that.data.ticket.qrImage]
        })
    },
    goPlace: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    goEvent: function(event) {
        wx.navigateTo({
            url: '../events/event?id=' + event.currentTarget.dataset.id
        })
    },
    addUser() {
        var that = this
        console.log(that.data)
        app.loading()
        app.callApi({
            url: 'object=ticket&action=getAddUserQRCode&id=' + that.data.ticket.id,
            success: function(res) {
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: [res.data.url]
                })
                app.loading(false)
            }
        });
    },
    claim() {
        var that = this
        var ticket = require('../../services/ticketService.js')
        ticket.claim(that.data.ticket.id)
    },
    buyTicket() {
        var that = this
        var ticket = require('../../services/ticketService.js');
        ticket.buy(that.data.ticket.id, that.data.ticket.nb, function(){
            wx.navigateTo({
                url: '../tickets/ticket?id=' + that.data.ticket.id
            })
        })
    },
    addTicket: function(e) {
        var that = this;
        if (that.data.ticket.nb < that.data.ticket.left) {
            that.data.ticket.nb += 1;
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    removeTicket: function(e) {
        var that = this;
        if (that.data.ticket.nb > 1) {
            that.data.ticket.nb -= 1;
            this.setData({
                ticket: that.data.ticket
            })
        }
    },
    removeUser(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        wx.showModal({
            title: 'Remove?/去掉？',
            content: 'Are you sure?/你确定吗？',
            showCancel: true,
            cancelText: 'No/不',
            confirmText: 'Yes/对',
            success: function(res) {
                if (res.confirm) {
                    app.loading()
                    app.callApi({
                        url: 'object=ticket&action=removeUser&id=' + that.data.ticket.id + '&uid=' + id,
                        success: function(res) {
                            app.loading(false)
                            var pages = getCurrentPages();
                            console.log('/' + pages[pages.length - 1].route)
                            wx.navigateTo({
                                url: '/' + pages[pages.length - 1].route + "?id=" + that.data.ticket.id,
                                complete: function(res) {
                                    console.log(res)
                                }
                            })
                        }
                    });
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {

        var that = this;
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        wx.showNavigationBarLoading();

        user.getUser(function(userData) {
            if (userData) {
                if (userData.account != 'registered') {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                    wx.showModal({
                        title: 'Not logged',
                        content: 'Please allow us to get your wechat nickname and create account. You must have an accout to access to your tickets.',
                        confirmText: "Ok",
                        showCancel: false,
                        success: function(res) {
                            if (res.confirm) {
                                wx.redirectTo({
                                    url: '../account/account'
                                })
                            }
                        }
                    });
                } else {
                    that.setData({
                        user: userData
                    });
                    wx.showLoading({
                        title: 'Loading',
                        mask: true
                    });
                    wx.showNavigationBarLoading();
                    var url = 'object=ticket&action=get&id=' + options.id
                    if (typeof options.mid != 'undefined') {
                        url += 'object=ticket&action=get&id=' + options.mid + '&matrix=1'
                    }
                    app.callApi({
                        url: url,
                        success: function(res) {
                            res.data.obj.nb = 1
                            that.setData({
                                ticket: res.data.obj,
                            });
                            wx.hideLoading();
                            wx.hideNavigationBarLoading();
                        }
                    });
                }
            }

            that.setData({
                isAdmin: userData.is_admin
            })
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
    onShareAppMessage: function() {
        return {
            title: 'Wallet',
            imageUrl: '/pictures/menu/wallet.png',
            path: 'pages/tickets/tiket',
            success: function(res) {},
            fail: function(res) {}
        }
    }
})