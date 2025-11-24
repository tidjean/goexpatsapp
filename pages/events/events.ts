const appInstance = getApp<IAppOption>()

Page({
    data: {
        eventsFirst: <any>[],
        eventsSecond: <any>[],
        gal: {},
        api: '',
        shareCard: { path: '', title: '', image: '' }
    },
    goto(event: WechatMiniprogram.BaseEvent) {
        appInstance.navigate2({
            url: '/pages/events/event?id=' + event.currentTarget.dataset.id
        })
    },
    setEvents(events: EventDef[]) {
        let first: EventDef[] = [];
        let second: EventDef[] = [];
        let end = 3;
        if (events.length < 3) {
            end = events.length;
        }
        for (let i = 0; i < end; i++) {
            first.push(events[i])
        }
        for (let j = 3; j < events.length; j++) {
            second.push(events[j])
        }
        this.setData({
            eventsFirst: first,
            eventsSecond: second
        })
    },
    addEvent() {
        wx.reLaunch({
            url: '/subpackage_admin/addListing/addListing?type=event'
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad() {
        const that = this

        appInstance.onLoad(true)

        appInstance.loading()

        appInstance.callApi({
            url: 'events',
            success(res: resGoexpatsApi) {
                that.setEvents(res.data.obj)
                appInstance.loading(false)
            }
        })

        const api = wx.getStorageSync('api')
        that.setData({
            api: api.name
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

    /**
     * 用户点击右上角分享
     */
    shareFn() {
        const that = this
        const path = appInstance.getPath()
        const api = wx.getStorageSync('api')
        const title = 'Events in ' + api.name
        const imageUrl = '';

        if (that.data.shareCard.title != '') {
            title = that.data.shareCard.title
        }
        imageUrl = that.data.shareCard.image

        //reset the sharing card
        that.setData({
            shareCard: { path: '', title: '', image: '' }
        })

        return {
            title,
            path,
            imageUrl
        }
    },

    onShareAppMessage() {
        return this.shareFn()
    },
    onShareTimeline() {
        return this.shareFn()
    }
})