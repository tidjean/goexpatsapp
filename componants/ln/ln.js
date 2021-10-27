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
        translate() {
            var that = this
            var app = getApp()
            app.ln(that.data.key, str => {
                if (typeof str != 'undefined') {
                    that.setData({
                        string: str
                    })
                }
            }, that.data.params)
        }
    }
})