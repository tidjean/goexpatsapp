var app = getApp();
var user = require('user.js');

function buy(mid, nb, fnRet) {
    app.loading()

    user.getUser(function(userData) {
        if (userData.account != 'registered') {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            wx.showModal({
                title: 'Account does not exist',
                content: 'Please create an account before make your purchase.',
                confirmText: "Ok",
                showCancel: false,
                success: function(res) {
                    if (res.confirm) {
                        wx.navigateTo({
                            url: '../account/account'
                        })
                    }
                }
            })
        } else {
            function makeid() {
                var text = "";
                var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
                for (var i = 0; i < 32; i++)
                    text += possible.charAt(Math.floor(Math.random() * possible.length));
                return text;
            }

            var key = 'tianjintidjeanpeterqwe123ASDcool';

            var data = {
                mid: mid,
                nb: nb
            };

            app.callApi({
                url: 'object=ticket&action=prepaid',
                data: data,
                header: {},
                method: 'POST',
                success: function(resPrepaid) {
                    var nonceStr = makeid();
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                    wx.requestPayment({
                        timeStamp: resPrepaid.data.timeStamp,
                        nonceStr: resPrepaid.data.nonceStr,
                        package: resPrepaid.data.package,
                        signType: 'MD5',
                        paySign: resPrepaid.data.paySign,
                        success: function(resPayed) {

                            wx.showModal({
                                title: 'Transaction succeed',
                                content: 'Thank you for your purchase you will find your ticket in the Wallet. Do you want to stay on the event page or display your ticket?',
                                showCancel: true,
                                cancelText: "Stay",
                                confirmText: "View",
                                success: function(res2) {
                                    if (res2.confirm) {
                                        wx.navigateTo({
                                            url: '../tickets/tikets?currentTab=ticket',
                                        });
                                    } else {
                                        fnRet()
                                    }
                                }
                            });
                        },
                        fail: function(res) {},
                    })
                },
                fail: function(res) {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                },
            });
        }
    });
}

function claim(mid, claimLeft) {
    app.callApi({
        url: 'object=ticket&action=getClaim',
        success: function(resClaim) {
            var claims = resClaim.data.obj.nb 
            if (claims <= 0) {
                wx.showModal({
                    title: 'Too many claims',
                    confirmText: 'Ok',
                    content: 'You alerady have 3 active claims, use one or contact our support to solve this situation.',
                    showCancel: false,
                })
            } else {
                wx.showModal({
                    title: claims + 'claim(s) left',
                    content: 'After claiming this voucher you will have ' + (claims - 1) + ' left to claim.',
                    showCancel: true,
                    cancelText: 'No',
                    confirmText: 'Ok',
                    success: function(res) {
                        if (res.confirm) {
                            app.loading()
                            user.getUser(function(userData) {
                                if (userData.account != 'registered') {
                                    app.loading(false)
                                    wx.showModal({
                                        title: 'Account does not exist',
                                        content: 'Please create an account before make your purchase.',
                                        confirmText: "Ok",
                                        showCancel: false,
                                        success: function(res) {
                                            if (res.confirm) {
                                                wx.navigateTo({
                                                    url: '../account/account'
                                                })
                                            }
                                        }
                                    })
                                } else {
                                    app.callApi({
                                        url: 'object=ticket&action=claim&id=' + mid,
                                        success: function(res) {
                                            app.loading(false)

                                            if (res.data.success) {
                                                wx.navigateTo({
                                                    url: '/pages/tickets/ticket?id=' + res.data.obj.id,
                                                })
                                            } else {
                                                wx.showModal({
                                                    title: 'Error',
                                                    content: res.data.message,
                                                    showCancel: false,
                                                    confirmText: 'Ok',
                                                    success: function(res) {
                                                        wx.navigateTo({
                                                            url: '/pages/tickets/tikets',
                                                        })
                                                    },
                                                    fail: function(res) {},
                                                    complete: function(res) {},
                                                })
                                            }
                                        }
                                    })
                                }
                            })
                        }
                    },
                    fail: function(res) {},
                    complete: function(res) {},
                })
            }
        }
    });
}

module.exports.buy = buy;
module.exports.claim = claim;