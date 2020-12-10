var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        gal: Object,
        title: String,
        img: {
            type: String,
            value: '',
            observer: 'changeImg'
        },
        exemple: {
            type: Boolean,
            value: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        gal: {}
    },

    /**
     * Component methods
     */
    methods: {
        goTo: function (event) {
            if (this.data.gal.appid) {
                wx.navigateToMiniProgram({
                    appId: this.data.gal.appid,
                    path: this.data.gal.url,
                })
            } else {
                app.navigate2({
                    url: '../' + event.currentTarget.dataset.url
                })
            }
        },
        changeImg(v) {
            var that = this
            that.data.gal.img = v
            that.setData({
                gal: that.data.gal
            })
        }
    },
    ready: function () {
        var app = getApp()
        var that = this
        if (!that.data.exemple) {
            app.callApi({
                url: 'object=gallery&action=get',
                success: function (res) {
                    that.setData({
                        gal: res.data.obj
                    })
                }
            })
        } else {
            var gal = {
                title: that.data.title,
                img: that.data.img
            }
            that.setData({
                gal
            })
        }
    }
})