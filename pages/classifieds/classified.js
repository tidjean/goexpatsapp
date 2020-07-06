// pages/classifieds/classified.js
var user = require('../../services/user.js');
var classifiedService = require('../../services/classifiedService.js');
var app = getApp();

Page({

        /**
         * 页面的初始数据
         */
        data: {
                classified: {},
        },
        postReview: function() {
                wx.navigateTo({
                        url: '../places/review_post?id=' + this.data.classified.id
                });
        },
        copyMail: function() {
                wx.setClipboardData({
                        data: this.data.classified.email,
                });
                wx.showToast({
                        title: 'Copy email into clipboard.',
                        icon: 'success',
                        duration: 2000
                })
        },
        copyWechat: function() {
                wx.setClipboardData({
                        data: this.data.classified.wechat,
                });
                wx.showToast({
                        title: 'Copy wechat into clipboard.',
                        icon: 'success',
                        duration: 2000
                })
        },
        openUrl: function() {
                wx.setClipboardData({
                        data: this.data.classified.web,
                });
                wx.showToast({
                        title: 'Copy URL into clipboard.',
                        icon: 'success',
                        duration: 2000
                })
        },
        makecall: function() {
                wx.makePhoneCall({
                        phoneNumber: this.data.classified.tel
                });
        },
        edit: function() {
                wx.navigateTo({
                        url: '../addListing/addListing?id=' + this.data.classified.id,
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
                                app.callApi({
                                        url: 'object=content&action=remove&id=' + that.data.classified.id,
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
                        },
                        fail: function(res) {},
                        complete: function(res) {},
                })
        },
        getClassified: function(id) {
                var that = this;
                classifiedService.getClassified(id, classified => {
                        that.setData({
                                classified
                        });
                        if (that.data.classified.state == 0) {
                                wx.hideShareMenu({})
                        }
                        if (typeof that.data.classified.swap.match == 'object' && that.data.classified.swap.match.Mstatus == 1) {
                                that.setData({
                                        displayMatch: true
                                })
                        }
                })
        },

        showPicture: function(e) {
                var urls = [];
                var index = e.currentTarget.dataset.index

                this.data.classified.pictures.forEach(function(e, i) {
                        urls.push(e);
                });
                wx.previewImage({
                        current: urls[index], // 当前显示图片的http链接
                        urls: urls // 需要预览的图片http链接列表 
                })
        },
        moment: function() {
                wx.navigateTo({
                        url: '../moment/moment?id=' + this.data.classified.id
                })
        },
        goWechatDesc: function() {
                var url = encodeURIComponent(this.data.classified.readmoreWechat);
                wx.navigateTo({
                        url: '../page/iframe?url=' + url
                })
        },
        manage() {
                var that = this
                var action = ['Manage Pictures', 'Edit', 'Remove']
                if (!that.data.classified.isCharity) {
                        action.push('Sold')
                }
                wx.showActionSheet({
                        itemList: action,
                        success: function(res) {
                                switch (res.tapIndex) {
                                        case 0:
                                                wx.navigateTo({
                                                        url: '/pages/gallery/gallery?id=' + that.data.classified.id,
                                                });
                                                break;
                                        case 1:
                                                that.edit();
                                                break;
                                        case 2:
                                                that.delete();
                                                break;
                                        case 3:
                                                that.sold();
                                                break;
                                }
                        }
                });
        },
        like() {
                var that = this;
                user.getUser(function(userData) {
                        if (userData.uid < 2) {
                                that.setData({
                                        login: true
                                })
                        } else {
                                app.loading();
                                app.callApi({
                                        url: 'object=classified&action=like&id=' + that.data.classified.id,
                                        success: function(res) {
                                                var tmp = that.data.classified;
                                                tmp.like = !(tmp.like);
                                                that.setData({
                                                        classified: tmp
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
        moderations(e) {
                var that = this
                app.loading()
                app.callApi({
                        url: 'object=listing&action=changeState&id=' + that.data.classified.id + '&state=' + e.currentTarget.dataset.state,
                        success: function(res) {
                                that.getClassified(that.data.classified.id)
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
                        if (h > 400) {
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
        buy() {
                classifiedService.buy(this.data.classified.id)
        },
        sold() {
                classifiedService.sold(this.data.classified.contentid, c => {
                        this.getClassified(this.data.classified.id)
                })
        },
        talk(e) {
                wx.navigateTo({
                        url: '../messages/message?uid=' + e.currentTarget.dataset.uid,
                })
        },
        onClose() {
                this.setData({
                        displayMatch: false
                })
        },
        swapAction(e) {
                switch (e.currentTarget.dataset.action) {
                        case 'decline':
                                classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '-2')
                                this.data.classified.swap.match.Mstatus = -2
                                this.setData({
                                        classified: this.data.classified,
                                        displayMatch: false
                                })
                                break;
                        case 'confirm':
                                classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '2')
                                this.data.classified.swap.match.Mstatus = 2
                                this.setData({
                                        classified: this.data.classified,
                                        displayMatch: false
                                })
                                break;
                        case 'discuss':
                                wx.navigateTo({
                                        url: '../messages/message?uid=' + this.data.classified.swap.match.user.id,
                                })
                                break;

                        default:
                                break;
                }
        },
        /**
         * 生命周期函数--监听页面加载
         */
        onLoad: function(options) {
                console.log('id:::', options.id);

                var that = this;
                app.loading();

                that.setData({
                        urlApi: app.globalData.urlApi
                });

                user.getUser(function(userData) {
                        that.setData({
                                user: userData
                        });
                        that.getClassified(options.id);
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
                        title: this.data.classified.title,
                        imageUrl: this.data.classified.pictures[0],
                        success: function(res) {},
                        fail: function(res) {}
                }
        }
})