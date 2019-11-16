var user = require('../../services/user.js');
var app = getApp();

// article.js
Page({

    /**
     * 页面的初始数据
     */
    data: {
        currentTab: 'infos',
        desc_active: '',
        id: 0,
        infos_active: 'active',
        gal: {},
        markers: [],
        place: {},
        user: "",
        longTitle: 'short'
    },
    goGroup: function() {
        wx.navigateTo({
            url: '../page/artipagecle?id=3156'
        })
    },
    showmap: function() {
        var that = this;
        wx.openLocation({
            latitude: parseFloat(that.data.place.jr_latitude),
            longitude: parseFloat(that.data.place.jr_longitude),
            scale: 28,
            name: that.data.place.jr_englishname,
            address: that.data.place.jr_localaddress
        });
    },
    makecall: function() {
        wx.makePhoneCall({
            phoneNumber: this.data.place.jr_telephone
        });
    },
    copylocalname: function() {
        wx.setClipboardData({
            data: this.data.place.jr_localname,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        });
    },
    copypinyinname: function() {
        wx.setClipboardData({
            data: this.data.place.jr_pinyinname,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    copyenglishname: function() {
        wx.setClipboardData({
            data: this.data.place.jr_englishname,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    copyMail: function() {
        wx.setClipboardData({
            data: this.data.place.jr_email,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    copyWechat: function() {
        wx.setClipboardData({
            data: this.data.place.jr_wechat,
        });
        wx.showToast({
            title: 'Copied',
            icon: 'success',
            duration: 2000
        })
    },
    copyPinyinAddress: function() {
        wx.setClipboardData({
            data: this.data.place.jr_englishaddress,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    copyChineseAddress: function() {
        wx.setClipboardData({
            data: this.data.place.jr_localaddress,
        });
        wx.showToast({
            title: 'Copied.',
            icon: 'success',
            duration: 2000
        })
    },
    openUrl: function() {
        wx.setClipboardData({
            data: this.data.place.jr_websiteurl,
        });
        wx.showToast({
            title: 'Copied',
            icon: 'success',
            duration: 2000
        })
    },
    showPicture: function() {
        var urls = [];
        this.data.place.pictures.forEach(function(e, i) {
            urls.push(e);
        });
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    tab: function(event) {
        this.setData({
            currentTab: event.currentTarget.dataset.tab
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
    postReview: function() {
        wx.navigateTo({
            url: '../places/review_post?id=' + this.data.place.id + '&review=1'
        });
    },
    searchTag: function(event) {
        wx.navigateTo({
            url: '../places/places?tag=' + event.currentTarget.dataset.value
        })
    },
    goDesc: function() {
        wx.navigateTo({
            url: '../page/description?id=' + this.data.place.contentid
        })
    },
    goWechatDesc: function() {
        var url = encodeURIComponent(this.data.place.readmoreWechat);
        wx.navigateTo({
            url: '../page/iframe?url=' + url
        })
    },
    getPlace: function(id) {
        var that = this;
        app.callApi({
            url: app.globalData.urlApi + 'api.php?object=place&action=get&id=' + id,
            success: function(res) {
                if (res.data.obj.title.length > 30) {
                    that.setData({
                        longTitle: "long"
                    });
                }
                // res.data.obj.old_events3 = res.data.obj.old_events.slice(0, 3);
                that.setData({
                    place: res.data.obj,
                    id: id
                });
                that.data.markers.push({
                    longitude: res.data.obj.jr_longitude,
                    latitude: res.data.obj.jr_latitude,
                    iconPath: '/pictures/infos_icons/here.png'
                });
                that.setData({
                    markers: [{
                        longitude: res.data.obj.jr_longitude,
                        latitude: res.data.obj.jr_latitude,
                        iconPath: '/pictures/infos_icons/here.png'
                    }],
                });
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            }
        });
    },
    goticket: function(event) {
        wx.navigateTo({
            url: '../tickets/ticket?id=' + event.currentTarget.dataset.ticketid,
            success: function(res) {},
            fail: function(res) {},
            complete: function(res) {},
        })
    },
    edit: function() {
        var that = this;
        wx.navigateTo({
            url: '../page/edit?id=' + that.data.place.contentid
        })
    },
    didi: function() {
        wx.setClipboardData({
            data: this.data.place.jr_localaddress,
        });
        wx.showModal({
            title: 'Open Didi',
            content: 'We have copied the adress in your clipboard. Please click on Launch then 允许 to start Didi and paste your destination adress',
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
                    app.callApi({
                        url: app.globalData.urlApi + 'api.php?object=content&action=remove&id=' + that.data.place.contentid,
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
    vote: function(event) {
        var that = this;
        var data = {
            listing_id: this.data.place.id,
            master_id: event.currentTarget.dataset.id
        }

        user.getUser(function(userData) {
            if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                wx.showModal({
                    title: 'Need to be register',
                    content: 'Please create or link your account first to be abble to vote',
                    showCancel: true,
                    cancelText: 'No',
                    confirmText: 'Ok',
                    success: function(res) {
                        if (res.confirm) {
                            wx.navigateTo({
                                url: '/pages/account/account',
                            })
                        }
                    },
                })
            } else {
                wx.showLoading({
                    title: 'Loading ....',
                    mask: true
                });
                wx.showNavigationBarLoading();
                app.callApi({
                    url: app.globalData.urlApi + 'api.php?object=place&action=vote',
                    data: data,
                    method: 'POST',
                    success: function(res) {
                        wx.showModal({
                            title: 'Thank you',
                            content: 'Thank you for your vote',
                            confirmText: 'you\'re welcome',
                            showCancel: false,
                            complete: function(res) {
                                if (res.confirm) {
                                    wx.navigateTo({
                                        url: '../places/place?id=' + that.data.place.id
                                    })
                                }
                            },
                        })
                    },
                    fail: function(res) {},
                    complete: function(res) {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();
                    },
                })
            }
        });

    },
    showOldEvent: function() {
        var that = this;
        that.data.place.old_events3 = that.data.place.old_events;
        that.setData({
            place: that.data.place
        })
    },
    moment: function() {
        wx.navigateTo({
            url: '../moment/moment?id=' + this.data.place.id
        })
    },
    manage() {
        var that = this;
        wx.showActionSheet({
            itemList: ['Manage Pictures', 'Edit', 'Remove'],
            success: function(res) {
                switch (res.tapIndex) {
                    case 0:
                        wx.navigateTo({
                            url: '/pages/gallery/gallery?id=' + that.data.place.id,
                        });
                        break;
                    case 1:
                        that.edit();
                        break;
                    case 2:
                        that.delete();
                        break;
                }
            }
        });
    },

    planningGo: function() {
        var that = this;
        app.loading();


        user.getUser(function(userData) {
            if (userData.account != 'registered') {
                app.loading(false);

                wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please create an account first.',
                    confirmText: "Ok",
                    showCancel: true,
                    cancelText: "No",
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
                    url: app.globalData.urlApi + 'api.php?object=place&action=planningGo&id=' + that.data.place.id,
                    success: function(res) {
                        app.callApi({
                            url: app.globalData.urlApi + 'api.php?object=place&action=getPlanningGoApi&id=' + that.data.place.id,
                            success: function(r) {
                                var q = wx.createSelectorQuery().select('#attendingC').boundingClientRect().exec((restRect) => {
                                    var place = that.data.place;
                                    place.userComming = r.data.obj.userComming;
                                    place.IUserComming = r.data.obj.IUserComming;
                                    that.setData({
                                        place: place
                                    })
                                    app.loading(false)
                                    wx.pageScrollTo({
                                        scrollTop: restRect[0].top,
                                        duration: 500,
                                    })
                                })
                            },
                        })
                    },
                })
            }
        });

    },
    clearListComming: function() {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        app.callApi({
            url: app.globalData.urlApi + 'api.php?object=place&action=planningGoClean&id=' + that.data.place.id,
            success: function(res) {
                user.getUser(function(userData) {
                    that.getPlace(that.data.place.id, userData.wechatId);
                });
            },
        })
    },
    uncollapseAttending: function() {
        this.setData({
            classColapseAttending: 'open'
        });
    },
    like() {
        var that = this;
        user.getUser(function(userData) {
            if (userData.uid < 2) {
                wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please create an account to have a favorite list.',
                    confirmText: "Ok",
                    showCancel: true,
                    cancelText: "No",
                    success: function(res) {
                        if (res.confirm) {
                            wx.navigateTo({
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
                app.callApi({
                    url: app.globalData.urlApi + 'api.php?object=place&action=like&id=' + that.data.place.id,
                    success: function(res) {
                        var tmp = that.data.place;
                        tmp.like = !(tmp.like);
                        that.setData({
                            place: tmp
                        });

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
            mask: true
        });
        wx.showNavigationBarLoading();

        user.getUser(function(userData) {
            that.setData({
                user: userData
            });
            that.getPlace(options.id);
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

    onShareAppMessage: function() {
        var that = this;
        console.log('asdf', that.data.place.pictures[0])
        return {
            title: that.data.place.title,
            path: '/pages/places/place?id=' + that.data.place.id,
            imageUrl: that.data.place.pictures[0],
            success: function(res) {},
            fail: function(res) {}
        }
    }
})