var user = require('../../services/user.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            contact: "ADDLISTING_CONTACT",
            phone: "ADDLISTING_PHONE",
            email: "ADDLISTING_EMAIL",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
            back: "COMMON_BACK"
        },
        showButton: true
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function () {
        var that = this

        //get the translation
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                that.setData({
                    ln
                })
            })
        })

        var s = wx.getStorageSync('dataPost')
        app.loading()
        if (typeof s.contactInfoDl == 'undefined' && typeof s.id == 'undefined') {
            user.getCOntactClassfied(ret => {
                s = Object.assign(s, ret)
                s.contactInfoDl = true
                that.setData({
                    s
                })
                wx.setStorageSync('dataPost', s)
            })
        } else {
            app.loading(false)
            that.setData({
                s
            })
        }
    },

    submit: function (e) {
        app.loading()
        var that = this
        that.setData({
            showButton: false
        })
        user.getUser(function (userData) {
            //send the request
            var url = 'object=classified&action=add'
            var s = wx.getStorageSync("dataPost")

            var tmplIds = [app.globalData.subscription['accept'],
                app.globalData.subscription['rejected'],
                app.globalData.subscription['message']
            ]

            wx.requestSubscribeMessage({
                tmplIds,
                complete: function () {
                    app.callApi({
                        url: url,
                        data: s,
                        method: 'POST',
                        success: function (res) {
                            if (res.data.success) {
                                //upload the images if there is some
                                var images = wx.getStorageSync('images')

                                if (images.length > 0) {
                                    wx.removeStorageSync('images')
                                    var type = '';
                                    type = 'listing';

                                    var uploadTask = [];
                                    var countUpFinished = 0
                                    var totalCount = images.length
                                    for (var i = 0; i < images.length; i++) {

                                        //send to the server
                                        uploadTask[i] = wx.uploadFile({
                                            url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type + '&api=' + app.globalData.appGoexpats[app.globalData.currentIndexApi].api,
                                            filePath: images[i],
                                            name: 'file',
                                            success: function (resImg) {
                                                var data = JSON.parse(resImg.data)
                                                if (data.success == false) {
                                                    app.modalError(data.message)
                                                }
                                                countUpFinished++
                                                if (countUpFinished == totalCount) {
                                                    app.loading(false)
                                                    wx.reLaunch({
                                                        url: '/subpackage/addListing/marketing?type=classified&id=' + res.data.obj.id
                                                    })
                                                }
                                            }
                                        })
                                    }
                                } else {
                                    app.loading(false)
                                    wx.reLaunch({
                                        url: '/subpackage/addListing/marketing?type=classified&id=' + res.data.obj.id
                                    })
                                }
                            } else {
                                app.loading(false)
                                app.modalError(res.data.message)
                            }
                        },
                        fail: function (res) {},
                        complete: function (res) {},
                    })
                }
            })
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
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