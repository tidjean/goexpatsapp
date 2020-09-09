// componants/event.js
Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        noaction: Boolean,
        showImage: {
            type: Boolean,
			value: true
        }
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        noaction: false
    },

    /**
     * Component methods
     */
    methods: {
        gotoEvent: function(event) {
            if (!this.data.noaction) {
                wx.navigateTo({
                    url: '../events/event?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showFullImage() {
            wx.previewImage({
                urls: [this.data.art.img] // 需要预览的图片http链接列表 
            })
        }
    }
})