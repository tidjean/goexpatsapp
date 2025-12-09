// Converted from JS to TS
// TODO: Add proper TypeScript types
const listingService = require('../../services/listingService.js')
const userService = require('../../services/userService')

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
        showImage: {
            type: Boolean,
            value: true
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
            type: 'event',
            isListing: true,
            lid: 0
        }
    },

    /**
     * Component methods
     */
    methods: {
        gotoEvent(event) {
            if (!this.data.noaction) {
                getApp<IAppOption>().navigate2({
                    url: '/pages/events/event?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPicuresF(e) {
            let index = e.currentTarget.dataset.index
            let urls = []
            this.data.art.medias.forEach(function (e, i) {
                // http simple, not https
                urls.push(e)
            })
            wx.previewImage({
                current: urls[index], // 当前显示图片的http链接
                urls: urls // 需要预览的图片http链接列表 
            })
        },
        moderation(e) {
            const that = this
            listingService.moderation(that.data.art.id, e.currentTarget.dataset.state, () => {
                let pages = getCurrentPages()
                let page = pages[pages.length - 1]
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
            const that = this
            const path = '/pages/page/go?id=' + that.data.art.id + '&api=' + getApp<IAppOption>().getApi()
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
            this.setData({ user })
        })
    }
})