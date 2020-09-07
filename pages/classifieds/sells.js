var classifiedService = require('../../services/classifiedService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        page: 0,
        classifieds3: [],
        classifieds: [],
        typeC: '',
        title: '',
        charityOnly: false,
        sort: 'date',
        category: '',
        categories: [],
        DrawerModalR: false,
        moreProduct: true,
        appTitle: app.globalData.title,
        apps: app.globalData.appGoexpats
    },
    showApps() {
        this.setData({
            showAppsB: true
        })
    },
    gotoApp(e) {
        var appId = e.currentTarget.dataset.appid
        wx.navigateToMiniProgram({
            appId,
            path: '/pages/classifieds/sells',
            envVersion: 'develop'
        })
    },
    onClose() {
        this.setData({
            showAppsB: false
        })
    },
    sort(e) {
        var that = this
        var filter = e.currentTarget.dataset.sort
        if (filter == 'price') {
            console.log(that, that.data, that.data.sort)
            switch (that.data.sort) {
                case 'priceAsc':
                    filter = 'priceDes'
                    break;
                case 'priceDes':
                    filter = 'priceAsc'
                    break;
                default:
                    filter = 'priceDes'
                    break;
            }
        }
        that.setData({
            sort: filter,
            page:0
        })
        that.getClassified()
    },
    charityOnlySwitch() {
        this.setData({
            category: '',
            charityOnly: !this.data.charityOnly,
            page:0
        })
        this.getClassified()
    },
    showcategories() {
        this.setData({
            DrawerModalR: true
        })
    },
    selectCategory(e) {
        this.setData({
            category: e.currentTarget.dataset.category,
            DrawerModalR: false,
            page:0
        })
        this.getClassified()
    },
    hideModal() {
        this.setData({
            DrawerModalR: false
        })
    },
    getClassified() {
        var that = this
        app.loading()
        app.callApi({
            url: "object=classified&action=getAll&page=" + that.data.page + "&type=second-hand-sales&chartityOnly=" + that.data.charityOnly + '&sort=' + that.data.sort + '&category=' + that.data.category,
            success: function (res) {
                var c3 = [];
                var call = [];
                if (that.data.page == 0) {
                    for (var i = 0; i < res.data.obj.length; i++) {
                        if (i < 6) {
                            c3.push(res.data.obj[i])
                        } else {
                            call.push(res.data.obj[i])
                        }
                    }
                    that.setData({
                        classifieds: call,
                        classifieds3: c3
                    })
                } else if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        classifieds: that.data.classifieds.concat(res.data.obj),
                    });
                }
                if (res.data.obj.length == 0 || res.data.obj.length < 30) {
                    that.setData({
                        moreProduct: false
                    })
                }
                that.setData({
                    page: that.data.page + 1
                })
                app.loading(false)
            }
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        app.loading()

        that.getClassified()
        classifiedService.getCategories(categories => {
            that.setData({
                categories
            })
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
    onShow: function () {},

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
     * Pagination
     */
    onReachBottom: function () {
        var that = this
        if (that.data.moreProduct) {
            // app.loading()
            // console.log('page', that.data.page)
            // app.callApi({
            //     url: 'object=classified&action=getAll&page=' +
            //         that.data.page + '&type=second-hand-sales&chartityOnly=' + that.data.charityOnly,
            //     success: function (res) {
            //         that.setData({
            //             page: that.data.page + 1,
            //         })
            //         if (typeof res.data.obj != null && res.data.obj != null) {
            //             that.setData({
            //                 classifieds: that.data.classifieds.concat(res.data.obj),
            //             });
            //         }
            //         if (res.data.obj.length == 0 || res.data.obj.length < 30) {
            //             that.setData({
            //                 moreProduct: false
            //             })
            //         }
            //         app.loading(false)
            //     }
            // });
            that.getClassified()
        }
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
        return {
            title: 'Classifieds - ' + this.data.title,
            success: function (res) {},
            fail: function (res) {}
        }
    },
    onShareTimeline: function () {
        return {
            title: 'Classifieds - ' + this.data.title,
            success: function (res) {},
            fail: function (res) {}
        }
    }
})