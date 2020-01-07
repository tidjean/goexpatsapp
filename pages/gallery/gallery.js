var user = require('../../services/user.js');
var app = getApp();

import {
    $wuxDialog
} from '../../dist/index';

Page({

    /**
     * Page initial data
     */
    data: {
        pictures: [],
        lid: 0
    },
    order(e) {
        var that = this;
        var order = e.currentTarget.dataset.order;
        var id = e.currentTarget.dataset.id;

        $wuxDialog().prompt({
            resetOnClose: true,
            title: 'Order',
            content: 'Define the position of the picture',
            fieldtype: 'number',
            password: 0,
            confirmText: 'Ok',
            cancelText: 'Cancel',
            closable: true,
            placeholder: order,
            maxlength: 3,
            onConfirm(e2, newOrder) {
                var picture1, picture2;

                for (var i = 0; i < that.data.pictures.length; i++) {
                    if (that.data.pictures[i].order == newOrder) {
                        that.data.pictures[i].order = order;
                        picture1 = that.data.pictures[i]
                    }
                }
                for (var i = 0; i < that.data.pictures.length; i++) {
                    if (that.data.pictures[i].id == id) {
                        that.data.pictures[i].order = newOrder;
                        picture2 = that.data.pictures[i];
                    }
                }
                wx.showNavigationBarLoading();
                wx.showLoading({
                    title: 'Loading',
                    mask: true,
                });

                //set the pictures list empty
                that.setData({
                    pictures: {}
                });

                //send the request to switch the order
                app.callApi({
                    url: 'object=media&action=changeOrder',
                    data: {
                        pictures: [picture1, picture2]
                    },
                    method: 'POST',
                    success: function (res) {
                        that.getPictures();
                    },
                    fail: function (res) { },
                    complete: function (res) {
                        wx.hideLoading();
                        wx.hideNavigationBarLoading();
                    },
                })
            },
        })
    },
    getPictures() {
        var that = this;

        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading',
            mask: true,
        });

        app.callApi({
            url: 'object=content&action=getGallery&id=' + that.data.lid + '&rid=' + that.data.rid,
            success: function (res) {
                that.setData({
                    pictures: res.data.obj
                })
            },
            complete: function (res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },
    preview(e) {
        var that = this;
        var urls = [];
        for (var i = 0; i < that.data.pictures.length; i++) {
            urls.push(that.data.pictures[i].url);
        }
        wx.previewImage({
            current: urls[e.currentTarget.dataset.index],
            urls: urls,
        })
    },
    deletePicture(e) {
        var that = this;
        var id = e.currentTarget.dataset.id;

        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading',
            mask: true,
        });

        //set the pictures list empty
        that.setData({
            pictures: {}
        });

        app.callApi({
            url: 'object=media&action=delete&id=' + id,
            method: 'GET',
            success: function (res) {
                that.getPictures();
            },
            fail: function (res) { },
            complete: function (res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    uploadPictures() {
        var that = this;
        var uploadTask = [];


        //set the pictures list empty
        that.setData({
            pictures: {}
        });

        wx.chooseImage({
            count: 9,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                wx.showNavigationBarLoading();
                wx.showLoading({
                    title: 'Uploading...',
                    mask: true,
                });
                user.getUser(function (userData) {

                    //send to the server
                    for (var i = 0; i < res.tempFilePaths.length; i++) {
                        uploadTask[i] = wx.uploadFile({
                            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + that.data.lid + '&user_id=' + userData.uid + '&type=listing&review_id=' + that.data.rid,
                            filePath: res.tempFilePaths[i],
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
                            }
                        })
                    }

                    for (var i = 0; i < res.tempFilePaths.length; i++) {
                        var totalfinished = 0;
                        uploadTask[i].onProgressUpdate(function (res) {
                            if (res.progress == 100) {
                                totalfinished++;
                            }
                            if (totalfinished == uploadTask.length) {
                                setTimeout(function () {
                                    that.getPictures();
                                }, 1000);
                            }
                        });
                    }
                });
            }
        })


    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        this.setData({
            lid: options.id,
            rid: options.rid
        });
        this.getPictures();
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