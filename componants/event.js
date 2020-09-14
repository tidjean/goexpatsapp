var app = getApp()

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
                app.navigate2({
                    url: '../events/event?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPicuresF: function (e) {
            var index = e.currentTarget.dataset.index
            var urls = []
            this.data.art.pictures.forEach(function (e, i) {
                // http simple, not https
                urls.push(e)
            })
            wx.previewImage({
                current: urls[index], // 当前显示图片的http链接
                urls: urls // 需要预览的图片http链接列表 
            })
        }
    }
})