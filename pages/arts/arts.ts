// Converted from JS to TS
// TODO: Add proper TypeScript types

// pages/arts/arts.js
let articleService = require('../../services/articleService.js')

Page({

    /**
     * 页面的初始数据
     */
    data: {
        // page is 1-based to match server expectations
        page: 1,
        arts3: [],
        arts: [],
        tags: [],
        type: '',
        api: ''
    },
    changeTag(e) {
        let value = e.currentTarget.dataset.value
        this.setData({
            type: value
        })
        this.selectTag()
    },
    selectTag() {
        const that = this
        that.data.tags.forEach((tag, i) => {
            that.data.tags[i].checked = (tag.value == that.data.type) ? '1' : '0'
        });
        that.setData({
            tags: that.data.tags,
            // reset to first page (1-based)
            page: 1
        })
        this.getArticles()
    },
    getArticles() {
        const that = this
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'articles?type=' + that.data.type + '&page=' + that.data.page,
            success(res) {
                if (that.data.page == 0) {
                    // split first 3 into a featured list and the rest into the main list
                    const incoming = res.data.obj || [];
                    const arts3 = incoming.slice(0, 3);
                    // ensure we don't keep duplicates between arts3 and arts
                    let arts = incoming.slice(3).filter(item => {
                        return !arts3.some(a => a.id === item.id);
                    });
                    that.setData({
                        arts3: arts3,
                        arts: arts
                    })
                } else {
                    // concatenate new items but avoid duplicates (by id)
                    const incoming = res.data.obj || [];
                    const existingIds = new Set((that.data.arts || []).map(a => a.id));
                    // also avoid ids already present in arts3
                    (that.data.arts3 || []).forEach(a => existingIds.add(a.id));
                    const newItems = incoming.filter(item => !existingIds.has(item.id));
                    that.setData({
                        arts: (that.data.arts || []).concat(newItems)
                    })
                }
                getApp<IAppOption>().loading(false)
            }
        })
    },
    onLoad(options) {
        const that = this
        getApp<IAppOption>().onLoad()
        const api = wx.getStorageSync('api')

        that.setData({
            type: (typeof options.type == "undefined") ? 'all' : options.type,
            api: api.name
        })

        articleService.getMainTags(tags => {
            that.setData({
                tags
            })
            that.selectTag(that.data.type)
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
        const that = this
        that.setData({
            page: that.data.page + 1,
        })
        that.getArticles()

    },

    shareFn() {
        const that = this

        const api = wx.getStorageSync('api')
        let path = '/pages/arts/arts?api=' + (api && api.api ? api.api : '')
        let title = 'Articles'
        let imageUrl = ''

        if (typeof that.data.shareCard === 'object' && that.data.shareCard !== null) {
            path = that.data.shareCard.path || path
            if (that.data.shareCard.title && that.data.shareCard.title !== '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image || imageUrl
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
        const share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        const share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 0)
        return share
    }
})