var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        event: null,
        gal: {},
        user: {},
        markers: [],
        currentTab: 'infos',
        longTitle: 'short',
        classColapseAttending: 'close'
    },
    gotoPlace: function(event) {
        wx.navigateTo({
            url: '../places/place?id=' + this.data.event.location.id
        })
    },
    goticket: function(event) {
        wx.navigateTo({
            url: '../tickets/ticket?id=' + event.currentTarget.dataset.ticketid,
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
            urls.push(e);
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
            data: this.data.event.contact_web,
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
        wx.navigateTo({
            url: '../' + where + '/' + where
        });
    },
    goDesc: function() {
        wx.navigateTo({
            url: '../page/description?id=' + this.data.event.id
        })
    },
    goWechatDesc: function() {
        var url = encodeURIComponent(this.data.event.readmoreWechat);
        wx.navigateTo({
            url: '../page/iframe?url=' + url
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
    addTicket: function(e) {
        var that = this;
        var index = e.currentTarget.dataset.ticket;
        if (this.data.event.tickets[index].nb < this.data.event.tickets[index].left) {
            that.data.event.tickets[index].nb += 1;
            this.setData({
                event: that.data.event
            })
        }
    },
    removeTicket: function(e) {
        var that = this;
        var index = e.currentTarget.dataset.ticket;

        if (this.data.event.tickets[index].nb > 1) {
            this.data.event.tickets[index].nb -= 1;
            this.setData({
                event: that.data.event
            })
        }
    },
    buyTicket: function(e) {
        var that = this;
        var index = e.currentTarget.dataset.ticket;
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        wx.showNavigationBarLoading();

        var userData = user.getUser('/pages/events/event?id=' + that.data.event.id);
        if (userData) {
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

                var data = {};
                data.openid = userData.wechatId;
                data.title = that.data.event.tickets[index].title_ticket;
                data.price = that.data.event.tickets[index].price * that.data.event.tickets[index].nb;
                data.nb = that.data.event.tickets[index].nb;
                data.mer = that.data.event.tickets[index];
                data.userid = userData.uid;

                wx.request({
                    url: app.globalData.urlApi + 'api.php?object=ticket&action=prepaid',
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
                            success: function(resPayed) {

                                //add a counter 
                                var date = Date.now();
                                var dataCounter = {
                                    userId: userData.uid,
                                    url: '/ticket/paid',
                                    params: resPayed,
                                    session: userData.session,
                                    time: new Date().toISOString().slice(0, 19).replace('T', ' ')
                                }

                                wx.request({
                                    url: app.globalData.urlApi + 'api.php?object=content&action=counter',
                                    data: dataCounter,
                                    method: 'POST',
                                    dataType: 'json',
                                })

                                var dataTicket = that.data.event.tickets[index];
                                dataTicket.userid = userData.uid;
                                dataTicket.timeStamp = resPrepaid.data.timeStamp;
                                dataTicket.nb = that.data.event.tickets[index].nb;
                                wx.request({
                                    url: app.globalData.urlApi + 'api.php?object=ticket&action=buy',
                                    data: dataTicket,
                                    method: 'POST',
                                    success: function(res) {


                                        //add a counter 
                                        var date = Date.now();
                                        dataCounter = {
                                            userId: userData.uid,
                                            url: '/ticket/created',
                                            params: 'ticketId : ' + res.data.obj.id,
                                            session: userData.session,
                                            time: new Date().toISOString().slice(0, 19).replace('T', ' ')
                                        }
                                        wx.request({
                                            url: app.globalData.urlApi + 'api.php?object=content&action=counter',
                                            data: dataCounter,
                                            method: 'POST',
                                            dataType: 'json',
                                        })

                                        wx.showModal({
                                            title: 'Transaction succeed',
                                            content: 'Thank you for your purchase you will find your ticket in the Wallet. Do you want to stay on the event page or display your ticket?',
                                            showCancel: true,
                                            cancelText: "Stay",
                                            confirmText: "View",
                                            success: function(res2) {
                                                if (res2.confirm) {
                                                    if (res.data.obj.id.length > 1) {
                                                        wx.navigateTo({
                                                            url: '../tickets/tikets?currentTab=ticket',
                                                        });
                                                    } else {
                                                        wx.navigateTo({
                                                            url: '../tickets/ticket?id=' + res.data.obj.id,
                                                        });
                                                    }
                                                } else {
                                                    var userData = user.getUser('/pages/events/event?id=' + that.data.event.id);
                                                    if (userData) {
                                                        that.getEvent(that.data.event.id, userData.wechatId);
                                                    }
                                                }
                                            }
                                        });
                                    },
                                    fail: function(res) {},
                                    complete: function(res) {},
                                })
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
        } else {
            wx.showModal({
                title: 'Not logged',
                content: 'Please allow us to get your wechat nickname and create account. You must have an accout to access to your tickets.',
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
        }
    },
    edit: function() {
        var that = this;
        wx.navigateTo({
            url: '../page/edit?id=' + that.data.event.id
        })
    },
    delete: function() {
        var that = this;
        wx.showModal({
            title: 'confirm',
            content: 'Are you sure you want to delete this content?',
            showCancel: true,
            cancelText: 'No',
            confirmText: 'Yes',
            success: function(res) {
                if (res.confirm) {
                    wx.request({
                        url: app.globalData.urlApi + 'api.php?object=content&action=remove&id=' + that.data.event.id,
                        success: function(res) {
                            wx.showToast({
                                title: 'Success',
                                icon: 'success',
                                image: '',
                                duration: 2000,
                                mask: true,
                                success: function(res) {
                                    wx.reLaunch({
                                        url: '/pages/index/index',
                                    })
                                },
                            })
                        },
                    })
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    getEvent: function(id, code) {
        var that = this;
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=event&action=get&id=' + id + '&code=' + code,
            success: function(res) {
                var markers = [];
                markers.push({
                    longitude: res.data.obj.location.jr_longitude,
                    latitude: res.data.obj.location.jr_latitude,
                    iconPath: '/pictures/infos_icons/here.png'

                });
                that.setData({
                    event: res.data.obj,
                    markers: markers,
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
    },
    didi: function() {
        wx.setClipboardData({
            data: this.data.event.location.didi,
        });
        wx.showModal({
            title: 'Open Didi',
            content: 'The address is into your clipboard, you can paste it in didi',
            showCancel: false,
            confirmText: 'Launch',
            success: function(res) {
                wx.navigateToMiniProgram({
                    appId: 'wxaf35009675aa0b2a',
                })
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    planningGo: function() {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        var userData = user.getUser('planningToGo?id=' + this.data.event.id);
        if (userData.uid < 2) {
            wx.showModal({
                title: 'Account does not exist',
                content: 'Please create an account to access your wallet.',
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
                url: app.globalData.urlApi + 'api.php?object=event&action=planningGo&id=' + this.data.event.id + '&uid=' + userData.uid,
                success: function(res) {
                    var userData = user.getUser('/pages/events/event?id=' + that.data.event.id);
                    if (userData) {
                        that.getEvent(that.data.event.id, userData.wechatId);
                    }
                },
            })
        }
    },

    clearListComming: function() {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=event&action=planningGoClean&id=' + this.data.event.id,
            success: function(res) {
                var userData = user.getUser('/pages/events/event?id=' + that.data.event.id);
                if (userData) {
                    that.getEvent(that.data.event.id, userData.wechatId);
                }
            },
        })
    },
    uncollapseAttending: function() {
        this.setData({
            classColapseAttending: 'open'
        });
    },

    manage() {
        var that = this;
        wx.showActionSheet({
            itemList: ['Manage Pictures', 'Edit', 'Remove'],
            success: function(res) {
                switch (res.tapIndex) {
                    case 0:
                        wx.navigateTo({
                            url: '/pages/gallery/gallery?id=' + that.data.event.id,
                        });
                        break;
                    case 1:
                        that.edit();
                        break;
                    case 2:
                        that.delette();
                        break;
                }
            }
        });
    },

    like() {
        var that = this;
        var userData = user.getUser();

        if (userData.uid < 2) {
            wx.showModal({
                title: 'Account does not exist',
                content: 'Please create an account to access your wallet.',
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
            wx.showLoading({
                title: 'Loading ....',
                mask: true
            });
            wx.showNavigationBarLoading();
            var userData = user.getUser();
            wx.request({
                url: app.globalData.urlApi + 'api.php?object=event&action=like&id=' + this.data.event.id + '&code=' + userData.wechatId,
                success: function(res) {
                    var tmp = that.data.event;
                    tmp.like = !(tmp.like);
                    that.setData({
                        event: tmp
                    });

                    var text = '';
                    if (tmp.like) {
                        text = 'Event added to favorite';
                    } else {
                        text = 'Event removed to favorite';
                    }
                    wx.showToast({
                        title: 'Success',
                        duration: 2000,
                        mask: true,
                    })
                },
                complete: function(res) {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                },
            })
        }
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        console.log('id:::', options.id);
        var that = this;

        wx.showNavigationBarLoading();

        that.setData({
            urlApi: app.globalData.urlApi
        });

        var userData = user.getUser('/pages/events/event?id=' + options.id);
        that.setData({
            user: userData
        });
        if (userData) {
            that.getEvent(options.id, userData.wechatId);
        }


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
            imageUrl: this.data.event.pictures[0],
            success: function(res) {},
            fail: function(res) {}
        }
    }
})