var user = require('../../services/user.js')
var placeService = require('../../services/placeService.js')
var app = getApp()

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
                place: null,
                user: "",
                longTitle: 'short',
                load: true,
                collapse: '',
                classColapseAttending: 'close',
        },
        tap(e) {
                console.log('iiii', e)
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
        showPicture: function(e) {
                var index = e.currentTarget.dataset.index
                var urls = [];
                this.data.place.pictures.forEach(function(e, i) {
                        urls.push(e);
                });
                wx.previewImage({
                        current: urls[index], // 当前显示图片的http链接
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
                placeService.getPlace(id, place => {
                        if (place.title.length > 30) {
                                that.setData({
                                        longTitle: "long"
                                });
                        }
                        place.old_events3 = place.old_events.slice(0, 1);
                        that.setData({
                                place: place,
                                id: id
                        });

                        if (that.data.place.state == 0) {
                                wx.hideShareMenu({})
                        }

                        that.data.markers.push({
                                longitude: place.jr_longitude,
                                latitude: place.jr_latitude,
                                iconPath: '/pictures/infos_icons/here.png'
                        });
                        that.setData({
                                markers: [{
                                        longitude: place.jr_longitude,
                                        latitude: place.jr_latitude,
                                        iconPath: '/pictures/infos_icons/here.png'
                                }],
                        });
                        app.loading(false)

                        let i = 0
                        numDH()

                        function numDH() {
                                if (i < 200) {
                                        setTimeout(function() {
                                                if (that.data.place.userComming.length >= i) {
                                                        that.setData({
                                                                likeCount: i,
                                                        })
                                                }
                                                if (that.data.place.hits >= i) {
                                                        that.setData({
                                                                visiteTotal: i,
                                                        })
                                                }
                                                if (that.data.place.reviews.length >= i) {
                                                        that.setData({
                                                                reviewsL: i
                                                        })
                                                }

                                                i++
                                                numDH();
                                        }, 10)
                                } else {
                                        that.setData({
                                                likeCount: that.data.place.userComming.length,
                                                visiteTotal: that.data.place.hits,
                                                reviewsL: that.data.place.reviews.length
                                        })
                                }
                        }

                        placeService.getReviews(id, r => {
                                that.data.place = { ...that.data.place,
                                        ...r
                                }
                                that.setData({
                                        place: that.data.place
                                })
                        })
                        that.collapse()
                })
        },
        coutNum(e) {
                // if (e > 1000 && e < 10000) {
                //         e = (e / 1000).toFixed(1) + 'k'
                // }
                // if (e > 10000) {
                //         e = (e / 10000).toFixed(1) + 'W'
                // }
                return e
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
                                                url: 'object=content&action=remove&id=' + that.data.place.contentid,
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
                var that = this
                app.loading()
                var data = {
                        listing_id: this.data.place.id,
                        master_id: event.currentTarget.dataset.id
                }

                user.getUser(function(userData) {
                        if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                                app.loading(false)
                                that.setData({
                                        login: true
                                })
                        } else {
                                wx.showNavigationBarLoading();
                                app.callApi({
                                        url: 'object=place&action=vote',
                                        data: data,
                                        method: 'POST',
                                        success: function(res) {
                                                app.loading()
                                                that.getPlace(that.data.place.id)
                                                wx.showModal({
                                                        title: 'Thank you',
                                                        content: 'Thank you for your vote',
                                                        confirmText: 'you\'re welcome',
                                                        showCancel: false,
                                                })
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
                        itemList: ['Manage Pictures', 'Edit', 'Remove', 'Clear fan list'],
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
                                        case 3:
                                                that.clearListComming();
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
                                that.setData({
                                        login: true
                                })
                        } else {
                                app.callApi({
                                        url: 'object=place&action=planningGo&id=' + that.data.place.id,
                                        success: function(res) {
                                                app.callApi({
                                                        url: 'object=place&action=getPlanningGoApi&id=' + that.data.place.id,
                                                        success: function(r) {
                                                                var place = that.data.place
                                                                place.userComming = r.data.obj.userComming;
                                                                place.IUserComming = r.data.obj.IUserComming;
                                                                that.setData({
                                                                        place,
                                                                        likeCount: place.userComming.length
                                                                })
                                                                app.loading(false)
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
                        url: 'object=place&action=planningGoClean&id=' + that.data.place.id,
                        success: function(res) {
                                user.getUser(function(userData) {
                                        that.getPlace(that.data.place.id, userData.wechatId);
                                });
                        },
                })
        },
        uncollapseAttending: function() {
                if (this.data.classColapseAttending == 'close') {
                        this.setData({
                                classColapseAttending: 'open'
                        });
                } else {
                        this.setData({
                                classColapseAttending: 'close'
                        });
                }
        },
        like() {
                var that = this;
                user.getUser(function(userData) {
                        if (userData.uid < 2) {
                                that.setData({
                                        login: true
                                })
                        } else {
                                app.loading()
                                app.callApi({
                                        url: 'object=place&action=like&id=' + that.data.place.id,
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
                                                app.loading(false)
                                        },
                                })
                        }

                });

        },
        moderations(e) {
                var that = this
                app.loading()
                app.callApi({
                        url: 'object=listing&action=changeState&id=' + that.data.place.id + '&state=' + e.currentTarget.dataset.state,
                        success: function(res) {
                                that.getPlace(that.data.place.id)
                                app.loading(false)
                        }
                })
        },
        collapse() {
                var that = this
                var q = wx.createSelectorQuery()
                q.select('#desc').boundingClientRect()
                q.exec((restRect) => {
                        var h = restRect[0].height
                        if (h > 200) {
                                that.setData({
                                        collapse: 'collapse'
                                })
                        }
                })
        },

        uncollapse() {
                var that = this
                that.setData({
                        collapse: ''
                })
        },
        talk() {
                wx.navigateTo({
                        url: '../messages/message?uid=' + this.data.place.created_by,
                })
        },
        goreviews() {
                var q = wx.createSelectorQuery()
                q.select('#reviews').boundingClientRect()
                q.exec((restRect) => {

                        wx.pageScrollTo({
                                scrollTop: restRect[0].top,
                                duration: 0,
                        })
                })
        },
        /**
         * 生命周期函数--监听页面加载
         */
        onLoad: function(options) {
                console.log('id:::', options.id)
                var that = this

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
                this.setData({
                        load: false
                })
        },
        /**
         * 生命周期函数--监听页面显示
         */
        onShow: function() {
                if (!this.data.load) {
                        this.getPlace(this.data.place.id);
                }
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
                return {
                        title: that.data.place.title,
                        path: '/pages/places/place?id=' + that.data.place.id,
                        imageUrl: that.data.place.pictures[0],
                        success: function(res) {},
                        fail: function(res) {}
                }
        }
})