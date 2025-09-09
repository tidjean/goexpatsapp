// Converted from JS to TS
// TODO: Add proper TypeScript types

import { isAdmin } from "../../services/userService"

var listingService = require('../../services/listingService.js')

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
    },

    /**
     * Component initial data
     */
    data: {
        showShareMenu: false,
        card: {
            isCard: true,
            path: '',
            title: '',
            type: 'classified',
            isListing: true,
            lid: 0
        },
        isAdmin: false
    },

    /**
     * Component methods
     */
    methods: {
        goToClassified(event) { // Article's details
            if (!this.data.noaction) {
                getApp<IAppOption>().navigate2({
                    url: '/pages/classifieds/classified?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showFullImage() {
            wx.previewImage({
                urls: [this.data.art.medias[0]] // 需要预览的图片http链接列表 
            })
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
        this.setData({
            isAdmin : isAdmin()
        });
    }
})