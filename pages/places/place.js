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

    goTo: function(event) {
        wx.navigateTo({
            url: '../' + event.currentTarget.dataset.url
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
            // http simple, not https
            urls.push("https://tianjin.goexpats.com/media/reviews/photos/" + e);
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
    gotoEvent: function(event) {
        wx.navigateTo({
            url: '../events/event?id=' + event.currentTarget.dataset.id
        })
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
            url: '../places/review_post?id=' + this.data.place.id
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
    getPlace: function(id, code) {
        var that = this;
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=place&action=get&id=' + id + "&code=" + code,
            success: function(res) {
                if (res.data.obj.title.length > 30) {
                    that.setData({
                        longTitle: "long"
                    });
                }
                that.setData({
                    place: res.data.obj,
                    id: id
                });
                console.log('place', res.data.obj)
                that.data.markers.push({
                    longitude: res.data.obj.jr_longitude,
                    latitude: res.data.obj.jr_latitude,
                    iconPath: '/pictures/infos_icons/here.png'
                });
                that.setData({
                    markers: that.data.markers,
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
        wx.navigateTo({
            url: '../page/iframe?url=XXXX',
            success: function(res) {},
            fail: function(res) {},
            complete: function(res) {},
        })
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
        wx.login({
            success: function(resL) {
                wx.getUserInfo({
                    success: function(usr) {
                        that.getPlace(options.id, resL.code);
                        that.setData({
                            user: usr.userInfo.nickName
                        })
                    },
                    fail: function() {
                        that.getPlace(options.id, "anonymous");
                        that.setData({
                            user: "anonymous"
                        })
                    }
                });
            },
            fail: function() {
                that.getPlace(options.id, "anonymous");
                that.setData({
                    user: "anonymous"
                })
            }
        })

        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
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

    onShareAppMessage: function() {
        return {
            title: this.data.place.title,
            path: '/pages/places/place?id=' + this.data.place.id,
            success: function(res) {},
            fail: function(res) {}
        }
    }
})