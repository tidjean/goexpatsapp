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
        displayCategoryType: false
    },
    formSubmit: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'classified' && (typeof s.typeclass == 'undefined' || s.typeclass == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please define the classified\'s type',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter your pseudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && (typeof s.jr_categorysell == 'undefined' || s.jr_categorysell == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please select a category.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && typeof s.charity != 'undefined' && s.charity.activated && (typeof s.jr_classifiedprice == 'undefined' || s.jr_classifiedprice == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter the price in RMB.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && that.data.images.length == 0 && !that.data.edit) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please upload at least one image.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Oops...',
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
                                app.navigate2({
                                    url: 'place1',
                                })
                                break;
                            case 1:
                                s['type'] = 'event';
                                app.navigate2({
                                    url: 'event1',
                                })
                                break;
                            case 2:
                                s['type'] = 'review';
                                app.navigate2({
                                    url: 'review1',
                                })
                                break;
                            case 3:
                                s['type'] = 'classified';
                                app.navigate2({
                                    url: 'classified2',
                                })
                                break;
                            case 4:
                                s['type'] = 'classified';
                                app.navigate2({
                                    url: 'sell1',
                                })
                                break;
                        }
                        // that.afterFirstStep(s.type)
                        wx.setStorageSync('dataPost', s)
                    }
                })
            } else {
                that.afterFirstStep(s.type)
                wx.setStorageSync('dataPost', s)
            }
        }
    },

    afterFirstStep: function (val) {
        switch (val) {
            case 'place':
                app.navigate2({
                    url: 'place1',
                })
                break;
            case 'event':
                app.navigate2({
                    url: 'event1',
                })
                break;
            case 'review': //review
                app.navigate2({
                    url: 'review1',
                })
                break;
            case 'classified':
                app.navigate2({
                    url: 'classified2',
                })
            case 'sell':
                app.navigate2({
                    url: 'classified2',
                })
                break;
        }
    },

    changeTitle(e) {
        var s = wx.getStorageSync('dataPost')
        s.title = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeDesc(e) {
        var s = wx.getStorageSync('dataPost')
        s.introtext = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeAnonymous(e) {
        var s = wx.getStorageSync('dataPost')
        s.alias = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    isAnonymous(e) {
        var s = wx.getStorageSync('dataPost')
        s.anonymous = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },

    //add picture to the librairie
    addPicture: function () {
        var that = this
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
                wx.setStorageSync('images', that.data.images)
            }
        })
    },

    //display or delete the picture
    imageClick: function (e) {
        var that = this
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
                    tmp.splice(e.currentTarget.dataset.i, 1)
                    that.setData({
                        images: tmp
                    })
                    wx.setStorageSync('images', that.data.images)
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
            displaySwap: false,
            displayCategoryType: false
        })
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        var value = e.detail.value

        s.jr_classifiedprice = value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    getCategoryName(val) {
        classifiedService.getCategories(categories => {
            for (var i = 0; i < categories.length; i++) {
                if (categories[i].value == val) {
                    this.setData({
                        catName: categories[i].text
                    })
                }
            }
        })
    },
    selectCategory(e) {
        var s = wx.getStorageSync('dataPost')
        s.jr_categorysell = e.currentTarget.dataset.val
        this.getCategoryName(e.currentTarget.dataset.val)
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
            displayCategories: false,
        })
    },
    onCharity() {
        var s = wx.getStorageSync('dataPost')

        if (typeof s.charity != 'undefined' && typeof s.charity.activated && 'undefined' && s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof s.charity == 'undefined' || typeof s.charity.cid == 'undefined') {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        }
    },
    onChangeCharity(e) {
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
                if (typeof s.charity == 'undefined' || typeof s.charity.cid == 'undefined' || s.charity.cid == 0) {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s)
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

                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        }
    },
    onChangeSwap(e) {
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

                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s)
            this.setData({
                s,
                displaySwap: s.swap.activated
            })
        }
    },
    selectSwapCategory(e) {
        var s = wx.getStorageSync('dataPost')
        var index = s.swap.cids.indexOf(e.detail.value)
        if (typeof s.swap.cids != 'object') {
            s.swap.cids = []
        }
        if (index == -1) {
            s.swap.cids.push(e.detail.value)
        } else {
            s.swap.cids.splice(index, 1)
        }
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    selectCharity(e) {
        var s = wx.getStorageSync('dataPost')
        s.charity.cid = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    charityPercentage(e) {
        var s = wx.getStorageSync('dataPost')
        s.charity.percentage = e.detail.value[0]
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    showClassifiedTypes() {
        var that = this
        app.loading()
        classifiedService.getClassifiedType(types => {
            var s = wx.getStorageSync('dataPost')
            var skip = true

            if (typeof s.typeclass != 'undefined') {
                skip = false
                for (var i = 0; i < types.length; i++) {
                    if (s.typeclass.includes(types[i].value)) {
                        types[i].checked = true
                    }
                }
            }

            that.setData({
                items: types,
                skip: skip,
                displayCategoryType: true
            })
        })
    },
    classifiedRadioChange: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s.typeclass = e.detail.value;
        if (s.typeclass == 'second-hand-sales') {
            s.type = 'sell'
        }
        wx.setStorageSync('dataPost', s)

        var typeclassName = ''
        classifiedService.getClassifiedType(types => {
            types.forEach(e => {
                if (e.value == s.typeclass) {
                    typeclassName = e.text
                }
            });
        })

        that.setData({
            s,
            skip: false,
            typeclassName
        })
    },
    goTAndC() {
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/terms-and-conditions',
        })
    },
    readmoreCharity(e) {
        var url = e.currentTarget.dataset.url
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/' + url,
        })
    },
    recommandCharity() {
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/introduce-charity',
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        console.log('asssdss:', options)

        if (options.type == 'sell') {
            var urls = [app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Sell-1.jpg']
            app.demo(urls, 'add')
        }

        app.loading()

        user.getUser(function (userData) {

            that.setData({
                user: userData
            })
            if (userData.account == 'registered') {

                if (typeof options.id != 'undefined') {
                    app.callApi({
                        url: 'object=content&action=getEdit&id=' + options.id,
                        success: function (res) {
                            var s = res.data.obj
                            wx.setStorageSync('dataPost', s)
                            if (options.type == 'sell' || s.type == 'sell') {
                                that.getCategoryName(s.jr_categorysell)
                            }
                            var typeclassName = ''
                            classifiedService.getClassifiedType(types => {
                                types.forEach(e => {
                                    if (e.value == s.jr_typeclas) {
                                        typeclassName = e.text
                                    }
                                });
                            })

                            that.setData({
                                s,
                                edit: true,
                                typeclassName
                            })
                            app.loading(false)
                        }
                    })
                } else {
                    var s = {}

                    if (typeof options.type != 'undefined') {
                        s.type = options.type
                        wx.setStorageSync('dataPost', s)
                    }

                    that.setData({
                        s,
                        edit: false
                    })
                    wx.setStorageSync('dataPost', s)
                    app.loading(false)
                }
            } else {
                that.setData({
                    login: true
                })
                app.loading(false)
            }
        })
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
        user.login()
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

    },
    onShareTimeline() {}
})