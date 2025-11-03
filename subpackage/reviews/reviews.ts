// Converted from JS to TS
// TODO: Add proper TypeScript types

// reviews.js

Page({

    /**
     * 页面的初始数据
     */
    data: {
        reviews: [],
        gal: {}
    },
    goto(event) {
        getApp<IAppOption>().navigate2({
            url: '/pages/page/go?id=' + event.currentTarget.dataset.id
        })
    },
    addReview() {
        wx.reLaunch({
            url: '/subpackage_admin/addListing/addListing?type=review'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        getApp<IAppOption>().onLoad()

        var that = this
        getApp<IAppOption>().loading()

        getApp<IAppOption>().callApi({
            // use new API path 'reviews' (app.callApi also includes legacy transform)
            url: 'reviews',
            success(res) {
                that.setData({
                    reviews: res.data.obj,
                })
                getApp<IAppOption>().loading(false)
            }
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
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },
    shareFn() {
        var that = this

        var title = 'Reviews'
        var path = getApp<IAppOption>().getPath()
        var imageUrl = ''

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
    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        return this.shareFn()
    },
    onShareTimeline() {
        return this.shareFn()
    }
})