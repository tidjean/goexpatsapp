// Converted from JS to TS
// TODO: Add proper TypeScript types

var classifiedService = require('../../services/classifiedService.js')

Page({

    /**
     * 页面的初始数据
     */
    data: {
        CustomBar: getApp<IAppOption>().globalData.CustomBar,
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
        appTitle: '',
        apps: getApp<IAppOption>().globalData.appGoexpats
    },
    showApps() {
        var that = this
        var data = {
            object: 'content',
            action: 'getCities',
            fnExec: res => {
                that.setData({
                    forceApp: true,
                    apps: res,
                    loading: false,
                })
                this.setData({
                    showAppsB: true
                })
            }
        }
        getApp<IAppOption>().apiCall(data)
    },
    gotoApp(e) {
        var api = e.currentTarget.dataset.api
        getApp<IAppOption>().changeAPI(api)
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
            page: 0
        })
        that.getClassified()
    },
    charityOnlySwitch() {
        this.setData({
            category: '',
            charityOnly: !this.data.charityOnly,
            page: 0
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
            page: 0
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
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: "classified/getAll/?page=" + that.data.page + "&type=second-hand-sales&charityOnly=" + that.data.charityOnly + '&sort=' + that.data.sort + '&category=' + that.data.category,
            success(res) {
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
                    })
                }
                if (res.data.obj.length == 0 || res.data.obj.length < 20) {
                    that.setData({
                        moreProduct: false
                    })
                }
                that.setData({
                    page: that.data.page + 1
                })
                getApp<IAppOption>().loading(false)
            }
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        var that = this
        var api = wx.getStorageSync('api')

        getApp<IAppOption>().onLoad()

        getApp<IAppOption>().loading()

        if (typeof options.tag != 'undefined') {
            that.setData({
                category: options.tag
            })
        }

        that.setData({
            appTitle: api.name,
        })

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
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() { },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * Pagination
     */
    onReachBottom() {
        var that = this
        if (that.data.moreProduct) {
            that.getClassified()
        }
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        var path = getApp<IAppOption>().getPath()

        //log the share
        getApp<IAppOption>().logShare(path, 0)

        return {
            title: this.data.appTitle + ' market',
            path
        }
    },
    onShareTimeline() {
        var path = getApp<IAppOption>().getPath()

        //log the share
        getApp<IAppOption>().logShare(path, 1)

        return {
            title: this.data.appTitle + ' market',
            path
        }
    }
})