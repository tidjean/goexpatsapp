// Converted from JS to TS
// TODO: Add proper TypeScript types

var userService = require('../../services/userService')

Component({
    /**
     * Component properties
     */
    properties: {
        gal: {
            type: Object,
            // optionalTypes removed to avoid runtime type errors in WeChat engine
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
            // ensure gal is an object before mutation
            const gal: any = (that.data.gal && typeof that.data.gal === 'object') ? that.data.gal : {}
            gal.url = pages[pages.length - 1].route

            getApp<IAppOption>().callApi({
                url: 'gallery/clicked/',
                method: "POST",
                data: gal
            })

            if ((gal as any).appid) {
                var p: any = {
                    appId: (gal as any).appid,
                }
                if ((gal as any).link != '' && (gal as any).link != null) {
                    p.path = (gal as any).link
                }
                wx.navigateToMiniProgram(p)
            } else if ((gal as any).link) {
                getApp<IAppOption>().navigate2({
                    url: (gal as any).link
                })
            }
        },
        changeImg(v) {
            var that = this
            // guard in case gal isn't an object yet
            const gal = (that.data.gal && typeof that.data.gal === 'object') ? that.data.gal : {}
            ;(gal as any).media = v
            that.setData({
                gal
            })
        },
        changeGal(v) {
            // Handle null or primitive values: coerce to object
            if (v == null || typeof v !== 'object') {
                v = {}
            }
            this.setData({
                gal: v
            })
        },
        adminGal() {
            var that = this
            userService.getUser(userData => {
                if (userData.isAdmin) {
                    getApp<IAppOption>().navigate2({
                        url: "/subpackage_admin/banners/banner?id=" + (that.data.gal && (that.data.gal as any).id || '')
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
        var that = this
        if (!that.data.exemple) {
            var pages = getCurrentPages()
            var url = pages[pages.length - 1].route

            getApp<IAppOption>().callApi({
                url: 'gallery/get/?url=' + url,
                success(res) {
                    // Ensure an object is provided to the property to satisfy the framework
                    const obj = res && res.data && typeof res.data.obj === 'object' && res.data.obj !== null
                        ? res.data.obj
                        : {}
                    that.setData({
                        gal: obj
                    })
                }
            })
        }
    }
})