var user = require('../../services/user.js')
var mediaService = require('../../services/mediaService.js')
var app = getApp()

Page({

    /**
     * Page initial data
     */
    data: {
        medias: [],
        lid: 0
    },
    order(e) {
        var that = this
        var order = e.currentTarget.dataset.order
        var id = e.currentTarget.dataset.id
        var newOrder = e.detail.value
        var media1, media2;

        console.log(order, id, newOrder)
        for (var i = 0; i < that.data.medias.length; i++) {
            if (that.data.medias[i].order == newOrder) {
                that.data.medias[i].order = order;
                media1 = that.data.medias[i]
            }
        }
        for (var i = 0; i < that.data.medias.length; i++) {
            if (that.data.medias[i].id == id) {
                that.data.medias[i].order = newOrder;
                media2 = that.data.medias[i];
            }
        }
        app.loading()

        //set the medias list empty
        that.setData({
            medias: {}
        })

        //send the request to switch the order
        console.log(media1, media2)
        app.callApi({
            url: 'media/changeOrder/',
            data: {
                medias: [media1, media2]
            },
            method: 'POST',
            success: function (res) {
                that.getmedias()
            },
            complete: function (res) {
                app.loading(false)
            },
        })
    },
    getmedias() {
        var that = this

        app.loading()

        app.callApi({
            url: 'content/getGallery/?id=' + that.data.lid + '&rid=' + that.data.rid,
            success: function (res) {
                that.setData({
                    medias: res.data.obj
                })
            },
            complete: function (res) {
                app.loading(false)
            },
        })
    },
    preview(e) {
        var that = this
        var urls = [];
        for (var i = 0; i < that.data.medias.length; i++) {
            urls.push(that.data.medias[i].url)
        }
        wx.previewImage({
            current: urls[e.currentTarget.dataset.index],
            urls: urls,
        })
    },
    deletemedia(e) {
        var that = this
        var id = e.currentTarget.dataset.id

        //set the medias list empty
        that.setData({
            medias: {}
        })

        mediaService.deletedMedia(id, function () {
            that.getmedias()
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    uploadmedias() {
        var that = this

        //set the medias list empty
        that.setData({
            medias: {}
        })
        app.globalData.isChoosingImage = true

        wx.chooseMedia({
            count: 9,
            sizeType: ['original', 'compressed'],
            mediaType: ['image', 'video'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false

                var medias = []
                res.tempFiles.forEach(file => {
                    medias.push({
                        type: res.type,
                        src: file.tempFilePath
                    })
                })
                
                //send to the server
                var mediaService = require('../../services/mediaService.js')
                mediaService.queueAddMedia(that.data.lid, that.data.rid, 'listing', medias, 0, () => {
                    setTimeout(() => {
                        app.loading(false)
                        that.getmedias()
                    }, 1000);
                }, 1)
            },
            complete(r) {
                consolelog(r)
            }
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        if (typeof options.rid == 'undefined') {
            options.rid = 0
        }
        if (typeof options.id == 'undefined') {
            options.id = 0
        }
        this.setData({
            lid: options.id,
            rid: options.rid
        })
        this.getmedias()
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})