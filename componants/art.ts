// Converted from JS to TS
// TODO: Add proper TypeScript types


Component({
    /**
     * Component properties
     */
    properties: {
        art: {
            type: Object,
            value: {}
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
            type: 'article',
            isListing: true,
            lid: 0
        }
    },

    /**
     * Component methods
     */
    methods: {
        goToArt(event) {
            getApp<IAppOption>().navigate2({
                url: '/pages/arts/art?id=' + event.currentTarget.dataset.id
            })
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

        share() {
            var that = this
            var path = '/pages/page/go?id=' + that.data.art.id + '&api=' + getApp<IAppOption>().getApi()
            var card = that.data.card
            card.path = path
            card.title = that.data.art.title
            card.medias = that.data.art.medias
            card.medias[0].type = 'photo'
            card.lid = that.data.art.id
            that.setData({
                showShareMenu: true,
                card
            })
        },
    }
})