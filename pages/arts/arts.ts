// Converted from JS to TS
// TODO: Add proper TypeScript types

// pages/arts/arts.js
var articleService = require('../../services/articleService.js')

Page({

    /**
     * 页面的初始数据
     */
    data: {
        page: 0,
        arts3: [],
        arts: [],
        tags: [],
        type: '',
        api: ''
    },
    changeTag(e) {
        var value = e.currentTarget.dataset.value
        this.setData({
            type: value
        })
        this.selectTag()
    },
    selectTag() {
        var that = this
        that.data.tags.forEach((tag, i) => {
            that.data.tags[i].checked = (tag.value == that.data.type) ? '1' : '0'
        });
        that.setData({
            tags: that.data.tags,
            page: 0
        })
        this.getArticles()
    },
    getArticles() {
        var that = this
        getApp<IAppOption>().loading()
        getApp<IAppOption>().callApi({
            url: 'article/getAll/?type=' + that.data.type + '&page=' + that.data.page,
            success(res) {
                if (that.data.page == 0) {
                    var arts3 = [];
                    var arts = [];
                    for (var i = 0; i < res.data.obj.length; i++) {
                        if (i < 3) {
                            arts3.push(res.data.obj[i])
                        } else {
                            arts.push(res.data.obj[i])
                        }
                    }
                    that.setData({
                        arts3: arts3,
                        arts: arts
                    })
                } else {
                    that.setData({
                        arts: that.data.arts.concat(res.data.obj)
                    })
                }
                getApp<IAppOption>().loading(false)
            }
        })
    },
    onLoad(options) {
        var that = this
        getApp<IAppOption>().onLoad()
        var api = wx.getStorageSync('api')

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
    onReachBottom(event) {
        var that = this
        that.setData({
            page: that.data.page + 1,
        })
        that.getArticles()

    },

    shareFn() {
        var that = this

        var api = wx.getStorageSync('api')
        var that = this
        var path = '/pages/arts/arts?api=' + api.api
        var title = 'Articles'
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
    onShareAppMessage() {
        var share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 0)
        return share
    },
    onShareTimeline() {
        var share = this.shareFn()
        getApp<IAppOption>().logShare(share.path, 0)
        return share
    }
})