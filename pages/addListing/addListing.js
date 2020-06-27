var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {},
        images: [],
        dataPost: {},
        action: 'main',
        items: null,
    },
    formSubmit: function (e) {
        var that = this;

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter a caption.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter your pseudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //ask type of content
            var s = wx.getStorageSync('dataPost')
            s.title = e.detail.value.title;
            s.introtext = e.detail.value.introtext;
            s.alias = e.detail.value.alias;

            //Save the title and the body
            if (typeof s.type == 'undefined') {
                wx.showActionSheet({
                    itemList: ['Place', 'Event', 'Review/Comment', 'Classified', 'Sells'],
                    success: function (res) {
                        switch (res.tapIndex) {
                            case 0:
                                s['type'] = 'place';
                                wx.navigateTo({
                                    url: 'place1',
                                })
                                break;
                            case 1:
                                s['type'] = 'event';
                                wx.navigateTo({
                                    url: 'event1',
                                })
                                break;
                            case 2:
                                s['type'] = 'review';
                                wx.navigateTo({
                                    url: 'review1',
                                })
                                break;
                            case 3:
                                s['type'] = 'classified';
                                wx.navigateTo({
                                    url: 'classified2',
                                })
                                break;
                            case 4:
                                s['type'] = 'classified';
                                wx.navigateTo({
                                    url: 'sell1',
                                })
                                break;
                        }
                        // that.afterFirstStep(s.type);
                        wx.setStorageSync('dataPost', s)
                    }
                });
            } else {
                that.afterFirstStep(s.type);
                wx.setStorageSync('dataPost', s)
            }
        }
    },

    afterFirstStep: function (val) {
        switch (val) {
            case 'place':
                wx.navigateTo({
                    url: 'place1',
                })
                break;
            case 'event':
                wx.navigateTo({
                    url: 'event1',
                })
                break;
            case 'review': //review
                wx.navigateTo({
                    url: 'review1',
                })
                break;
            case 'classified':
                wx.navigateTo({
                    url: 'classified1',
                })
            case 'sell':
                wx.navigateTo({
                    url: 'classified2',
                })
                break;
        }
    },

    changeTitle(e) {
        var s = wx.getStorageSync('dataPost')
        s.title = e.detail.value
        wx.setStorageSync('dataPost', s);
        this.setData({
            s,
        })
    },
    changeDesc(e) {
        var s = wx.getStorageSync('dataPost')
        s.introtext = e.detail.value
        wx.setStorageSync('dataPost', s);
        this.setData({
            s,
        })
    },

    //add picture to the librairie
    addPicture: function () {
        var that = this;
        wx.chooseImage({
            count: 9 - that.data.images.length,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                for (var i = 0; i < res.tempFilePaths.length; i++) {
                    var check = app.checkImageExtension(res.tempFilePaths[i])
                    if (check) {
                        that.data.images.push(res.tempFilePaths[i])
                    } else {
                        wx.showModal({
                            title: 'Incorrect format',
                            content: 'Please select an image (png, jpeg, jpg, gif or svg).',
                            showCancel: false,
                            confirmText: 'Ok',
                        })
                    }
                }
                that.setData({
                    images: that.data.images
                })
                wx.setStorageSync('images', that.data.images);
            }
        })
    },

    //display or delete the picture
    imageClick: function (e) {
        var that = this;
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function (res) {
                if (res.confirm) {
                    wx.previewImage({
                        current: that.data.images[e.currentTarget.dataset.i],
                        urls: that.data.images,
                    })
                } else {
                    var tmp = that.data.images;
                    tmp.splice(e.currentTarget.dataset.i, 1);
                    that.setData({
                        images: tmp
                    })
                    wx.setStorageSync('images', that.data.images);
                }
            },
            fail: function (res) {},
            complete: function (res) {},
        })
    },
    showCategories() {
        classifiedService.getCategories(categories => {
            this.setData({
                displayCategories: true,
                categories
            })
        })
    },
    onClose() {
        this.setData({
            displayCategories: false,
            displayCharity: false,
            displaySwap: false
        })
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        s.jr_classifiedprice = e.detail.value
        wx.setStorageSync('dataPost', s);
        this.setData({
            s,
        })
    },
    selectCategory(e) {
        var s = wx.getStorageSync('dataPost')
        s.jr_categorysell = e.currentTarget.dataset.val
        wx.setStorageSync('dataPost', s);
        this.setData({
            s,
            displayCategories: false
        })
    },
    onCharity() {
        var s = wx.getStorageSync('dataPost')
        if (s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof s.charity.csid == 'undefined') {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s);
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        }
    },
    onChangeCharity(e) {
        console.log(e, e.detail.value)
        var s = wx.getStorageSync('dataPost')

        if (typeof s.charity == 'undefined') {
            s.charity = {
                activated: e.detail.value,
                percentage: 50,
                cid: 0
            }
        }
        s.charity.activated = e.detail.value
        if (s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof s.charity.csid == 'undefined') {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s);
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s);
            this.setData({
                s,
                displayCharity: s.charity.activated
            })
        }
    },
    onSwap() {
        var s = wx.getStorageSync('dataPost')

        if (s.swap.activated) {
            classifiedService.getCategories(categories => {

                wx.setStorageSync('dataPost', s);
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        }
    },
    onChangeSwap(e) {
        console.log(e, e.detail.value)
        var s = wx.getStorageSync('dataPost')

        if (typeof s.swap == 'undefined') {
            s.swap = {
                activated: e.detail.value,
                cids: []
            }
        }
        s.swap.activated = e.detail.value
        if (s.swap.activated) {
            classifiedService.getCategories(categories => {

                wx.setStorageSync('dataPost', s);
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s);
            this.setData({
                s,
                displaySwap: s.swap.activated
            })
        }
    },
    selectSwapCategory(e) {
        console.log(e)
        var s = wx.getStorageSync('dataPost')
        var index = s.swap.cids.indexOf(e.detail.value)
        if (typeof s.swap.cids != 'object') {
            s.swap.cids = []
        }
        console.log(s.swap.cids, typeof s.swap.cids)
        if (index == -1) {
            s.swap.cids.push(e.detail.value)
        } else {
            s.swap.cids.splice(index, 1)
        }
        wx.setStorageSync('dataPost', s);
        this.setData({
            s
        })
    },
    selectCharity(e) {
        var s = wx.getStorageSync('dataPost')
        s.charity.cid = e.detail.value
        wx.setStorageSync('dataPost', s);
        this.setData({
            s
        })
    },
    charityPercentage(e) {
        var s = wx.getStorageSync('dataPost')
        s.charity.percentage = e.detail.value[0]
        wx.setStorageSync('dataPost', s);
        this.setData({
            s
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this;
        app.loading()

        user.getUser(function (userData) {
            that.setData({
                user: userData
            });
            if (userData.account == 'registered') {
                that.setData({
                    user: userData,
                });

                if (typeof options.id != 'undefined') {
                    app.callApi({
                        url: 'object=content&action=getEdit&id=' + options.id,
                        success: function (res) {
                            var s = res.data.obj
                            wx.setStorageSync('dataPost', s);
                            that.setData({
                                s
                            })
                            app.loading(false)
                        }
                    });
                } else {
                    var s = wx.getStorageSync('dataPost')
                    s.typeclass = 'second-hand-sales'
                    if (typeof options.type != 'undefined') {
                        s.type = options.type
                        wx.setStorageSync('dataPost', s);
                    }

                    that.setData({
                        s
                    })
                    app.loading(false)
                }
            } else {
                that.setData({
                    login: true
                })
                app.loading(false)
            }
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
    onHide: function () {},

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {
        user.login();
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

    }
})