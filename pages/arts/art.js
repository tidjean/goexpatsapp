// pages/articles/article.js
var user = require('../../services/user.js');
var app = getApp();

Page({

        /**
         * 页面的初始数据
         */
        data: {
                article: {},
                collapse: ''
        },

        postReview: function () {
                wx.navigateTo({
                        url: '../reviews/review_post?id=' + this.data.article.id
                });
        },
        edit: function () {
                var that = this;
                wx.navigateTo({
                        url: '../page/edit?id=' + that.data.article.id
                })
        },
        delete: function () {
                var that = this;
                wx.showModal({
                        title: 'confirm',
                        content: 'Are you sure you want to delete this content?',
                        showCancel: true,
                        cancelText: 'No',
                        confirmText: 'Yes',
                        success: function (res) {
                                if (res.confirm) {
                                        app.callApi({
                                                url: 'object=content&action=remove&id=' + that.data.article.id,
                                                success: function (res) {
                                                        wx.showToast({
                                                                title: 'Success',
                                                                icon: 'success',
                                                                image: '',
                                                                duration: 2000,
                                                                mask: true,
                                                                success: function (res) {
                                                                        wx.reLaunch({
                                                                                url: '/pages/index/index',
                                                                        })
                                                                },
                                                        })
                                                },
                                        })
                                }
                        },
                        fail: function (res) {},
                        complete: function (res) {},
                })
        },
        getarticle: function (id, code) {
                var that = this;
                app.callApi({
                        url: 'object=article&action=get&id=' + id,
                        success: function (res) {
                                res.data.obj.id = id;
                                that.setData({
                                        article: res.data.obj,
                                });
                                that.collapse()
                                app.loading(false)

                                let i = 0
                                numDH()

                                function numDH() {
                                        if (i < 200) {
                                                setTimeout(function () {
                                                        if (that.data.article.hits >= i) {
                                                                that.setData({
                                                                        visiteTotal: i,
                                                                })
                                                        }
                                                        if (that.data.article.comments.length >= i) {
                                                                that.setData({
                                                                        reviewsL: i
                                                                })
                                                        }

                                                        i++
                                                        numDH();
                                                }, 10)
                                        } else {
                                                that.setData({
                                                        visiteTotal: that.data.article.hits,
                                                        reviewsL: that.data.article.comments.length
                                                })
                                        }
                                }
                        }
                });
        },
        showPicture: function (e) {
                var index = e.currentTarget.dataset.index
                var urls = [];
                this.data.article.pictures.forEach(function (e, i) {
                        urls.push(e);
                });
                wx.previewImage({
                        current: urls[index], // 当前显示图片的http链接
                        urls: urls // 需要预览的图片http链接列表 
                })
        },
        goDesc: function () {
                wx.navigateTo({
                        url: '../page/description?id=' + this.data.place.contentid
                })
        },
        goWechatDesc: function () {
                var url = encodeURIComponent(this.data.article.readmoreWechat);
                wx.navigateTo({
                        url: '../page/iframe?url=' + url + '&title=' + this.data.article.title
                })
        },
        manage() {
                var that = this;
                wx.showActionSheet({
                        itemList: ['Manage Pictures', 'Edit', 'Remove'],
                        success: function (res) {
                                switch (res.tapIndex) {
                                        case 0:
                                                wx.navigateTo({
                                                        url: '/pages/gallery/gallery?id=' + that.data.article.id,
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
        like() {
                var that = this;
                user.getUser(function (userData) {
                        if (userData.uid < 2) {
                                that.setData({
                                        login: true
                                })
                        } else {
                                app.loading();
                                app.callApi({
                                        url: 'object=article&action=like&id=' + that.data.article.id,
                                        success: function (res) {
                                                var tmp = that.data.article;
                                                tmp.like = !(tmp.like);
                                                that.setData({
                                                        article: tmp
                                                });

                                                wx.showToast({
                                                        title: 'Success',
                                                        duration: 2000,
                                                        mask: true,
                                                })
                                        },
                                        complete: function (res) {
                                                app.loading(false);
                                        },
                                })
                        }
                });

        },

        collapse() {
                var that = this
                var q = wx.createSelectorQuery()
                q.select('#desc').boundingClientRect()
                q.exec((restRect) => {
                        var h = restRect[0].height
                        if (h > 800) {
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
        /**
         * 生命周期函数--监听页面加载
         */
        onLoad: function (options) {
                var that = this;
                app.loading
                console.log('id:::', options.id);

                user.getUser(function (userData) {
                        that.setData({
                                user: userData
                        });
                        that.getarticle(options.id);
                });
        },
        /**
         * 生命周期函数--监听页面初次渲染完成
         */
        onReady: function () {

        },

        /**
         * 生命周期函数--监听页面显示
         */
        onShow: function () {

        },

        /**
         * 生命周期函数--监听页面隐藏
         */
        onHide: function () {

        },

        /**
         * 生命周期函数--监听页面卸载
         */
        onUnload: function () {

        },

        /**
         * 页面相关事件处理函数--监听用户下拉动作
         */
        onPullDownRefresh: function () {

        },

        /**
         * 页面上拉触底事件的处理函数
         */
        onReachBottom: function () {

        },

        /**
         * 用户点击右上角分享
         */
        onShareAppMessage: function () {
                return {
                        title: this.data.article.title,
                        imageUrl: this.data.article.pictures[0],
                        success: function (res) {},
                        fail: function (res) {}
                }
        },
        onShareTimeline: function () {
                return {
                        title: this.data.article.title,
                        imageUrl: this.data.article.pictures[0],
                        success: function (res) {},
                        fail: function (res) {}
                }
        }
})