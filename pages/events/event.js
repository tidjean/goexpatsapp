Page({

    /**
     * 页面的初始数据
     */
    data: {
        event: {},
        gal: {},
        markers: [],
        currentTab: 'infos',
        longTitle: 'short'
    },
    goTo: function(event) {
        wx.redirectTo({
            url: '../' + event.currentTarget.dataset.url
        })
    },
    gotoPlace: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + this.data.event.location.id
        })
    },
    tab: function(event) {
        this.setData({
            currentTab: event.currentTarget.dataset.tab
        });
    },
    postReview: function() {
        wx.navigateTo({
            url: '../places/review_post?id=' + this.data.event.id
        });
    },
    showPicture: function() {
        var urls = [];
        this.data.event.pictures.forEach(function(e, i) {
            urls.push("https://www.tianjinexpats.com/media/reviews/photos/" + e);
        });
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    makecall: function() {
        wx.makePhoneCall({
            phoneNumber: this.data.event.contact_tel
        });
    },
    copyMail: function() {
        wx.setClipboardData({
            data: this.data.event.contact_email,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    copyWechat: function() {
        wx.setClipboardData({
            data: this.data.event.contact_wechat,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    openUrl: function() {
        wx.setClipboardData({
            data: this.data.event.contact_we,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    showmap: function() {
        var that = this;
        wx.openLocation({
            latitude: parseFloat(that.data.event.location.jr_latitude),
            longitude: parseFloat(that.data.event.location.jr_longitude),
            scale: 28,
            name: that.data.event.location.name,
            address: that.data.event.location.address
        });
    },
    GotoAddress: function(event) {
        var where = event.currentTarget.dataset.where;
        if (where == 'home') {
            where = 'index';
        }
        wx.redirectTo({
            url: '../' + where + '/' + where
        });
    },
    goDesc: function() {
        wx.redirectTo({
            url: '../page/description?id=' + this.data.event.id
        })
    },
    showmap: function() {
        var that = this;
        wx.openLocation({
            latitude: parseFloat(that.data.event.location.jr_latitude),
            longitude: parseFloat(that.data.event.location.jr_longitude),
            scale: 28,
            name: that.data.event.location.name,
            // address: that.data.event.location.address
        });
    },
    moment: function() {
        wx.navigateTo({
            url: '../moment/moment?id=' + this.data.event.id
        })
    },
    buyTicket: function() {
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
                            url: 'https://www.tianjinexpats.com/api.php?object=user&action=get',
                            method: 'POST',
                            data: data,
                            success: function(res2) {
                                wx.hideLoading();
                                wx.hideNavigationBarLoading();

                                //user doesnt not exist
                                if (res2.data.success !== true) {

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
                                    function makeid() {
                                        var text = "";
                                        var possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
                                        for (var i = 0; i < 32; i++)
                                            text += possible.charAt(Math.floor(Math.random() * possible.length));
                                        return text;
                                    }

                                    var key = 'tianjintidjeanpeterqwe123ASDcool';

                                    var data = {};
                                    data.openid = res2.data.obj.wechatId;
                                    data.title = that.data.event.ticket.title_ticket;
                                    data.price = that.data.event.ticket.price;
                                    wx.request({
                                        url: 'https://tianjin.goexpats.com/api.php?object=ticket&action=prepaid',
                                        data: data,
                                        header: {},
                                        method: 'POST',
                                        success: function(resPrepaid) {
                                            var timeStamp = Math.floor(Date.now() / 1000);
                                            var nonceStr = makeid();
                                            wx.hideLoading();
                                            wx.hideNavigationBarLoading();
                                            wx.requestPayment({
                                                timeStamp: resPrepaid.data.timeStamp,
                                                nonceStr: resPrepaid.data.nonceStr,
                                                package: resPrepaid.data.package,
                                                signType: 'MD5',
                                                paySign: resPrepaid.data.paySign,
                                                success: function(res) {


                                                    var dataTicket = that.data.event.ticket;
                                                    dataTicket.userid = res2.data.obj.uid;
                                                    wx.request({
                                                        url: 'https://tianjin.goexpats.com/api.php?object=ticket&action=buy',
                                                        data: dataTicket,
                                                        method: 'POST',
                                                        success: function(res) {
                                                            wx.showModal({
                                                                title: 'Transaction succeed',
                                                                content: 'Thank you for your purchase you will find your ticket in the Wallet.',
                                                                showCancel: false,
                                                            });
                                                            console.log(res);
                                                        },
                                                        fail: function(res) {},
                                                        complete: function(res) {},
                                                    })
                                                },
                                                fail: function(res) {},
                                            })
                                        },
                                        fail: function(res) {
                                            console.log('fail prepayid', res);
                                            wx.hideLoading();
                                            wx.hideNavigationBarLoading();
                                        },
                                    });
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
                            user: ''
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
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        console.log('id:::', options.id);
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
        });
        wx.showNavigationBarLoading();
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=event&action=get&id=' + options.id,
            success: function(res) {
                var markers = [];
                markers.push({
                    longitude: res.data.obj.jr_longitude,
                    latitude: res.data.obj.jr_latitude
                });
                that.setData({
                    event: res.data.obj,
                    markers: markers,
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        })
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
            title: this.data.event.title,
            path: '/pages/events/event?id=' + this.data.event.id,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})