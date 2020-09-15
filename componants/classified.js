var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        noaction: Boolean,
        index: {
            type: Boolean,
            value: false
        },
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        noaction: false,
        popVisible: false,
        version: Math.floor((Math.random() * 100) + 1)
    },

    /**
     * Component methods
     */
    methods: {
        goToClassified: function (event) { // Article's details
            if (!this.data.noaction) {
                app.navigate2({
                    url: '../classifieds/classified?id=' + event.currentTarget.dataset.id
                })
            }
        },
        showPopup() {
            if (this.data.art.userid > 0) {
                this.setData({
                    popVisible: true
                })
            }
        },
        c(e) {
            this.setData({
                popVisible: false
            })
        },
        showFullImage() {
            wx.previewImage({
                urls: [this.data.art.img] // 需要预览的图片http链接列表 
            })
        }
    }
})