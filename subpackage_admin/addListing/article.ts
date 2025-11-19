// Converted from JS to TS
// TODO: Add proper TypeScript types

var listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        tags: [],
        tagsDisplay: [],
        search: '',
        showButton: true
    },
    searchE(e) {
        this.setData({
            search: e.detail.value
        })
        this.filter(e.detail.value)
    },
    filter() {
        var that = this
        var val = that.data.search
        var tmp = []
        that.data.tags.forEach(tag => {
            if (val === '' || tag.value.indexOf(val) !== -1 || tag.text.indexOf(val) !== -1) {
                tmp.push(tag)
            }
        })
        that.setData({
            tagsDisplay: tmp
        })
    },
    changeTag(e) {
        var that = this
        var id = e.currentTarget.dataset.id
        that.data.tags.forEach((tag, i) => {
            if (tag.id === id) {
                that.data.tags[i].checked = !tag.checked
            }
        });
        that.setData({
            tags: that.data.tags
        })
        that.filter()
    },
    createTag() {
        var that = this
        articleService.createTag(this.data.search, tag => {
            that.data.tags.push(tag)
            that.setData({
                tags: that.data.tags
            })
            that.filter()
        })
    },
    submit() {
        this.setData({
            showButton: false
        })
        var s = wx.getStorageSync('dataPost')

        var tags = []
        this.data.tags.forEach(tag => {
            if (tag.checked) {
                tags.push(tag)
            }
        });
        s.tags = tags

        // Use listingService.save() and set type to 'article'
        s.type = 'article'
        listingService.save(s, (_r: any) => {
            wx.reLaunch({
                url: '/pages/index/index',
            })
        })
    },

    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        articleService.getAllTags(tags => {
            if (typeof s.id != 'undefined' && s.tags && Array.isArray(s.tags)) {
                tags.forEach((tag, i) => {
                    if (s.tags.indexOf(tag.value) !== -1) {
                        tags[i].checked = true
                    }
                });
            }
            that.setData({
                tags,
                tagsDisplay: tags
            })
            that.filter
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})