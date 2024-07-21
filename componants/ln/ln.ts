// componants/ln.js
Component({
    /**
     * Component properties
     */
    properties: {
        key: {
            type: String,
            observer: 'translate',
        },
        params: {
            type: Array,
            default: [],
            observer: 'translate'
        }
    },

    /**
     * Component initial data
     */
    data: {
        string: ''
    },

    /**
     * Component methods
     */
    methods: {
        translate(e: string | Array<string>) {
            var that = this
            var app = getApp()
            if (typeof e == 'string') {
                that.setData({
                    key: e
                })
            } else {
                that.setData({
                    params: e
                })
            }

            app.ln(that.data.key, str => {
                if (typeof str != 'undefined') {
                    that.setData({
                        string: str
                    })
                }
            }, [that.data.params])
        }
    }
})