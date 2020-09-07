var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 1,
        classifieds3: [],
        classifieds: [],
        typeC: '',
        title: '',
        charityOnly: false
    },
    addClassified: function () {
        if (this.data.ebay) {
            var s = {}
            s.type = 'sell'
            wx.setStorageSync('dataPost', s)
            wx.navigateTo({
                url: '/pages/addListing/addListing?type=sell'
            })
        } else {
            wx.navigateTo({
                url: '/pages/addListing/addListing?type=classified'
            })
        }
    },
    charityOnlySwitch() {
        this.setData({
            charityOnly: !this.data.charityOnly
        })
        this.getClassified()
    },
    getClassified() {
        var that = this
        app.loading()
        app.callApi({
            url: 'object=classified&action=getAll&page=0&type=' + that.data.typeC + "&chartityOnly=" + that.data.charityOnly,
            success: function (res) {
                var c3 = [];
                var call = [];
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
                app.loading(false)
            }
        })
    },
    swap() {
        wx.navigateTo({
            url: './swap'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        app.loading()

        var title = ""
        var ebay = false
        switch (options.type) {
            case 'job-offer':
                title = "Jobs Offers"
                break;
            case 'looking-for-a-job':
                title = "Jobs Seekers"
                break;
            case 'roomate':
                title = "Roommates"
                break;
            case 'second-hand-sales':
                title = "Ebay"
                ebay = true
                break;
            case 'friendship-language-sports-partner':
                title = "Personals"
                break;
        }
        that.setData({
            typeC: options.type,
            title: title,
            ebay
        })
        that.getClassified()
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
     * Pagination
     */
    onReachBottom: function () {
        var that = this;
        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();
        app.callApi({
            url: 'object=classified&action=getAll&page=' +
                that.data.page + '&type=' + that.data.typeC + "&chartityOnly=" + that.data.charityOnly,
            success: function (res) {
                that.setData({
                    page: that.data.page + 1,
                });
                if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        classifieds: that.data.classifieds.concat(res.data.obj),
                    });
                }
                wx.hideLoading();
            }
        });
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