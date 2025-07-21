// Converted from JS to TS
// TODO: Add proper TypeScript types

var userService = require('../services/userService')

Component({
    /**
     * Component properties
     */
    properties: {
        gal: {
            type: Object,
            value: {},
            observer: 'changeGal'
        },
        title: {
            type: String,
            value: ''
        },
        media: {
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
    data: {},

    /**
     * Component methods
     */
    methods: {
        goTo() {
            var that = this

            var pages = getCurrentPages()
            that.data.gal.url = pages[pages.length - 1].route

            getApp<IAppOption>().callApi({
                url: 'gallery/clicked/',
                method: "POST",
                data: that.data.gal
            })

            if (this.data.gal.appid) {
                var p: any = {
                    appId: this.data.gal.appid,
                }
                if (this.data.gal.link != '' && this.data.gal.link != null) {
                    p.path = this.data.gal.link
                }
                wx.navigateToMiniProgram(p)
            } else {
                getApp<IAppOption>().navigate2({
                    url: this.data.gal.link
                })
            }
        },
        changeImg(v) {
            var that = this
            that.data.gal.media = v
            that.setData({
                gal: that.data.gal
            })
        },
        changeGal(v) {
            var that = this
            // Handle null or undefined values
            if (v == null || v == undefined || typeof v !== 'object') {
                v = {}
            }
            that.data.gal = v
            that.setData({
                gal: that.data.gal
            })
        },
        adminGal() {
            var that = this
            userService.getUser(userData => {
                if (userData.isAdmin) {
                    getApp<IAppOption>().navigate2({
                        url: "/subpackage_admin/banners/banner?id=" + that.data.gal.id
                    })
                }
            })
        },
        addBanner() {
            getApp<IAppOption>().navigate2({
                url: "/subpackage_admin/addListing/marketing?m=1"
            })
        },
    },
    ready() {
        var app = getApp()
        var that = this
        if (!that.data.exemple) {
            var pages = getCurrentPages()
            var url = pages[pages.length - 1].route

            getApp<IAppOption>().callApi({
                url: 'gallery/get/?url=' + url,
                success(res) {
                    that.setData({
                        gal: res.data.obj
                    })
                }
            })
        }
    }
})