// reviews.js
var app = getApp()
var user = require('../../services/user.js')

Page({

    /**
     * 页面的初始数据
     */
    data: {
        reviews: [],
        gal: {}
    },
    goto: function (event) {
        app.navigate2({
            url: '../places/place?id=' + event.currentTarget.dataset.id
        })
    },
    addReview: function () {
        wx.reLaunch({
            url: '/pages/addListing/addListing?type=review'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this
        app.loading()

        app.callApi({
            url: 'object=review&action=getAll',
            success: function (res) {
                that.setData({
                    reviews: res.data.obj,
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
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },
    shareFn() {
        var that = this

        var title = 'Reviews'
        var path = '/pages/reviews/reviews'
        var imageUrl = ''

        if (typeof that.data.shareCard == 'object') {
            console.log('----------', that.data.shareCard)
            path = that.data.shareCard.path
            title = that.data.shareCard.title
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
    onShareAppMessage: function () {
        return this.shareFn()
    },
    onShareTimeline: function () {
        return this.shareFn()
    }
})