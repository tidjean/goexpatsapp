// componants/place.ts
/// <reference path="../typings/index.d.ts" />

var userService = require('../../services/userService')
var listingService = require('../../services/listingService.js')
var placeService = require('../../services/placeService.js')

Component({
    /**
     * Component properties
     */
    properties: {
        art: {
            type: Object,
            value: {}
        },
        noaction: {
            type: Boolean,
            value: false
        },
        index: {
            type: Boolean,
            value: false
        },
        vote: {
            type: Object,
            value: {}
        }
    },

    /**
     * Component initial data
     */
    data: {
        showShareMenu: false,
        user: {},
        card: {
            isCard: true,
            path: '',
            title: '',
            type: 'place',
            isListing: true,
            lid: 0
        },
        mediaUrl: getApp<IAppOption>().globalData.mediasUrl
    },

    /**
     * Component methods
     */
    methods: {
        goto(event) {
            if (!this.data.noaction) {
                getApp<IAppOption>().navigate2({
                    url: '/pages/places/place?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPicuresF(e) {
            var index = e.currentTarget.dataset.index
            var urls = []
            this.data.art.medias.forEach(function (e, i) {
                // http simple, not https
                urls.push(e)
            })
            wx.previewImage({
                current: urls[index], // 当前显示图片的http链接
                urls: urls // 需要预览的图片http链接列表 
            })
        },
        voteFn() {
            placeService.vote(this.data.art.id, this.data.vote.id)
        },
        moderation(e) {
            var that = this
            listingService.moderation(that.data.art.id, e.currentTarget.dataset.state, () => {
                var pages = getCurrentPages()
                var page = pages[pages.length - 1]
                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    getApp<IAppOption>().refresh()
                }
            })
        },
        chat() {
            getApp<IAppOption>().navigate2({
                url: '/subpackage/messages/message?uid=' + this.data.art.userid
            })
        },
        share() {
            var that = this
            var path = '/pages/page/go?id=' + that.data.art.id + '&api=' + getApp<IAppOption>().getApi()
            that.data.card.path = path
            that.data.card.title = that.data.art.title
            that.data.card.medias = that.data.art.medias
            that.data.card.lid = that.data.art.id

            that.setData({
                showShareMenu: true,
                card: that.data.card
            })
        },
    },
    ready() {
        userService.getUser(user => {
            this.setData({
                user
            })
        })
    }
})