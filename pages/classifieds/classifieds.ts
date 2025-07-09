// Converted from JS to TS
// TODO: Add proper TypeScript types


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
        charityOnly: false,
        api: ''
    },
    addClassified() {
        if (this.data.ebay) {
            var s: any = {}
            s.type = 'sell'
            wx.setStorageSync('dataPost', s)
            wx.reLaunch({
                url: '/subpackage_admin/addListing/addListing?type=sell'
            })
        } else {
            wx.reLaunch({
                url: '/subpackage_admin/addListing/addListing?type=classified'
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
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'classified/getAll/?page=0&type=' + that.data.typeC + "&charityOnly=" + that.data.charityOnly,
            success(res) {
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
                getApp<IAppOption>().loading(false)
            }
        })
    },
    swap() {
        getApp<IAppOption>().navigate2({
            url: './swap'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        var that = this

        getApp<IAppOption>().onLoad()

        getApp<IAppOption>().loading()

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
        var api = wx.getStorageSync('api')

        that.setData({
            typeC: options.type,
            title: title,
            ebay,
            api: api.name
        })
        that.getClassified()
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {

    },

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
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'classified/getAll/?page=' +
                that.data.page + '&type=' + that.data.typeC + "&charityOnly=" + that.data.charityOnly,
            success(res) {
                that.setData({
                    page: that.data.page + 1,
                })
                if (typeof res.data.obj != null && res.data.obj != null) {
                    that.setData({
                        classifieds: that.data.classifieds.concat(res.data.obj),
                    })
                }
                getApp<IAppOption>().loading(false)
            }
        })
    },

    /**
     * 用户点击右上角分享
     */
    shareFn() {
        var that = this
        var path = getApp<IAppOption>().getPath()
        var title = 'Classifieds - ' + this.data.title
        var imageUrl = '';

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image
        }

        //reset the sharing card
        that.setData({
            shareCard: null
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    onShareAppMessage() {
        var share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        var share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 1)
        return share
    }
})