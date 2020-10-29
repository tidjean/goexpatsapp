var app = getApp()
var user = require('../../services/user.js')

Page({

    /**
     * Page initial data
     */
    data: {
        items: {}
    },

    inputChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    validEvent3: function (e) {
        app.loading()
        var that = this
        var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_notification-after-post.jpg']

        user.getUser(function (userData) {
            //send the request
            var url = 'object=event&action=add';
            var s = wx.getStorageSync("dataPost")

            app.callApi({
                url: url,
                data: s,
                method: 'POST',
                success: function (res) {

                    var returnData = res.data.obj;

                    if (res.data.success) {

                        //define retrunr URL
                        var urlR = '/pages/events/event?id=' + returnData.return.id

                        //upload the images if there is some
                        var images = wx.getStorageSync('images')
                        wx.removeStorageSync('images')

                        if (images.length) {
                            var type = '';
                            type = 'listing';

                            var uploadTask = [];
                            var countUpFinished = 0
                            var totalCount = images.length
                            for (var i = 0; i < images.length; i++) {

                                //send to the server
                                uploadTask[i] = wx.uploadFile({
                                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type + '&code=' + userData.wechatId,
                                    filePath: images[i],
                                    name: 'file',
                                    success: function (res) {
                                        var data = JSON.parse(res.data)
                                        if (data.success == false) {
                                            wx.showModal({
                                                title: 'Oops...',
                                                content: data.message,
                                                confirmText: 'Ok',
                                                showCancel: false
                                            })
                                        }
                                        countUpFinished++
                                        if (countUpFinished == totalCount) {
                                            app.loading(false)
                                            app.demo(urls, 'permission', function () {
                                                that.setData({
                                                    notification: true
                                                })
                                            })
                                        }
                                    }
                                })
                            }
                        } else {
                            app.loading(false)
                            app.demo(urls, 'permission', function () {
                                that.setData({
                                    notification: true
                                })
                            })
                        }
                    } else {
                        app.loading(false)

                        wx.showModal({
                            title: 'Oops...',
                            content: res.data.message,
                            confirmText: 'Ok',
                            showCancel: false
                        })
                    }
                },
                fail: function (res) {},
                complete: function (res) {},
            })
        })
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
                })
            } else {
                wx.hideLoading()
                wx.hideNavigationBarLoading()
                wx.showModal({
                    title: 'Moderation',
                    content: 'Your post will be moderate by our team before being published',
                    confirmText: 'Ok',
                    showCancel: false,
                    success: function (res) {
                        wx.redirectTo({
                            url: '/pages/index/index',
                        })
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            }
            wx.removeStorageSync('dataPost')
            wx.removeStorageSync('images')
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {

        var list = ['name', 'price', 'phone', 'email', 'wechat', 'website']
        var that = this
        var s = wx.getStorageSync('dataPost')

        for (var i = 0; i < list.length; i++) {
            if (typeof s[list[i]] != 'undefined') {
                that.data.items[list[i]] = s[list[i]];
            }
        }
        that.setData({
            items: that.data.items
        })

    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})