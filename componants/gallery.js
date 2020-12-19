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
            var that = this

            var pages = getCurrentPages()
            that.data.gal.url = pages[pages.length - 1].route

            app.callApi({
                url: 'object=gallery&action=clicked',
                method: "POST",
                data: that.data.gal,
                success: function (res) {
                    app.loading(false)
                    console.log('gallery;', res);        
                }
            })

            if (this.data.gal.appid) {
                wx.navigateToMiniProgram({
                    appId: this.data.gal.appid,
                    path: this.data.gal.url,
                })
            } else {
                app.navigate2({
                    url: '../' + event.currentTarget.dataset.link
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
            var pages = getCurrentPages()
            var url = pages[pages.length - 1].route

            app.callApi({
                url: 'object=gallery&action=get&url=' + url,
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