// tikets.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        tickets: [],
        expired: [],
        fidelities: [],
        buyTickets: []
    },
    goTicket: function(event) {
        wx.showLoading({
            title: 'Loading',
        });
        wx.showNavigationBarLoading();

        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=ticket&action=generateQr&id=' + event.currentTarget.dataset.id,
            success: function(res) {
                console.log(res.data)
                var urls = [];
                urls.push(res.data.url);
                wx.previewImage({
                    current: '', // 当前显示图片的http链接
                    urls: urls,
                })
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
            fail: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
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
    showcondition: function(event) {
        wx.showModal({
            title: 'Conditions',
            content: event.currentTarget.dataset.ticket.condition + " / expire on : " + event.currentTarget.dataset.ticket.expire,
            showCancel: false,
            success: function(res) {},
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    showconditionFidelity: function(event) {
        wx.showModal({
            title: 'Conditions',
            content: event.currentTarget.dataset.ticket.condition + " / expire on : " + event.currentTarget.dataset.ticket.expire + " --- Your points: " + event.currentTarget.dataset.ticket.points,
            showCancel: false,
            success: function(res) {},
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
        });
        wx.showNavigationBarLoading();
        wx.login({
            success: function(resL) {
                wx.getUserInfo({
                    success: function(res) {
                        that.setData({
                            code: resL.code
                        });
                        var data = {
                            code: resL.code,
                        };
                        //check if the user exist in joomla
                        wx.request({
                            url: 'https://tianjin.goexpats.com/api.php?object=user&action=get',
                            method: 'POST',
                            data: data,
                            success: function(res2) {
                                //user doesnt not exist
                                if (res2.data.success !== true) {
                                    wx.hideLoading();
                                    wx.hideNavigationBarLoading();

                                    wx.showModal({
                                        title: 'Account does not exist',
                                        content: 'Please create an account. You must have an accout to access to your tickets.',
                                        confirmText: "Ok",
                                        showCancel: false,
                                        success: function(res) {
                                            if (res.confirm) {
                                                wx.redirectTo({
                                                    url: '../account/account'
                                                })
                                            }
                                        }
                                    })
                                } else {
                                    wx.request({
                                        url: 'https://tianjin.goexpats.com/api.php?object=ticket&action=getAll&id=' + res2.data.obj.uid,
                                        success: function(resT) {
                                            console.log(resT.data)
                                            that.setData({
                                                fidelities: resT.data.obj['fidelity'],
                                                tickets: resT.data.obj['tickets'],
                                                expired: resT.data.obj['expired'],
                                                buyTickets: resT.data.obj['buyTickets']
                                            });
                                            wx.hideLoading();
                                            wx.hideNavigationBarLoading();
                                        },
                                        fail: function(res) {
                                            wx.hideLoading();
                                            wx.hideNavigationBarLoading();
                                        },
                                    })
                                }
                            },
                            fail: function() {
                                wx.hideLoading();
                                wx.hideNavigationBarLoading();
                            }
                        })
                    },
                    fail: function(res) {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();

                        that.setData({
                            nickName: ''
                        });
                        wx.showModal({
                            title: 'Not logged',
                            content: 'Please allow us to get your wechat nickname and create account. You must have an accout to access to your tickets.',
                            confirmText: "Ok",
                            showCancel: false,
                            success: function(res) {
                                if (res.confirm) {
                                    wx.openSetting({
                                        complete: function() {
                                            wx.openSetting({
                                                complete: function() {
                                                    wx.redirectTo({
                                                        url: '../index/index'
                                                    })
                                                }
                                            });
                                        }
                                    });
                                }
                            }
                        })
                    }
                });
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
    onShareAppMessage: function() {

    }
})