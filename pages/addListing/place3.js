var app = getApp()
var user = require('../../services/user.js');

Page({

    /**
     * Page initial data
     */
    data: {
        list: ['en_name', 'py_name', 'cn_name', 'phone', 'email', 'wechat', 'website'],
        items: {}
    },

    inputChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validPlace3: function(e) {
        app.loading()
        var that = this;
        user.getUser(function(userData) {
            //send the request
            var url = 'object=place&action=add';
            var s = wx.getStorageSync("dataPost")

            app.callApi({
                url: url,
                data: s,
                method: 'POST',
                success: function(res) {

                    var returnData = res.data.obj;

                    if (res.data.success) {

                        //define retrunr URL
                        var urlR = '/pages/places/place?id=' + returnData.return.id;

                        //upload the images if there is some
                        var images = wx.getStorageSync('images');
                        if (images.length) {
                            var type = '';
                            type = 'listing';

                            var uploadTask = [];
                            var countUpFinished = 0
                            var totalCount = images.length
                            for (var i = 0; i < images.length; i++) {

                                //send to the server
                                uploadTask[i] = wx.uploadFile({
                                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type,
                                    filePath: images[i],
                                    name: 'file',
                                    success: function (res) {
                                        var data = JSON.parse(res.data)
                                        if (data.success == false) {
                                            wx.showModal({
                                                title: 'Error',
                                                content: data.message,
                                                confirmText: 'Ok',
                                                showCancel: false
                                            })
                                        }
                                        countUpFinished++
                                        if (countUpFinished == totalCount) {
                                            that.redirect(urlR);
                                        }
                                    }
                                })
                            }
                        } else {
                            that.redirect(urlR);
                        }
                    } else {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();

                        wx.showModal({
                            title: 'Error',
                            content: res.data.message,
                            confirmText: 'Ok',
                            showCancel: false
                        });
                    }
                },
                fail: function(res) {},
                complete: function(res) {},
            })
        });
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },

    //redirect after the content was added
    redirect: function (red) {
        user.getUser(function (userData) {
            if (userData.is_admin) {
                wx.redirectTo({
                    url: red,
                });
            } else {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
                wx.showModal({
                    title: 'Moderation',
                    content: 'Your post will be moderate by our team before being published',
                    confirmText: 'Ok',
                    showCancel: false,
                    success: function (res) {
                        wx.redirectTo({
                            url: '/pages/index/index',
                        });
                    },
                    fail: function (res) { },
                    complete: function (res) { },
                })
            }
            wx.removeStorageSync('dataPost')
            wx.removeStorageSync('images')
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        for (var i = 0; i < that.data.list.length; i++) {
            if (typeof s[that.data.list[i]] != 'undefined') {
                that.data.items[that.data.list[i]] = s[that.data.list[i]];
            }
        }
        that.setData({
            items: that.data.items
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})