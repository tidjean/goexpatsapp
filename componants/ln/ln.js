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
            default: []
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
        translate(key = this.data.key) {
            var that = this
            var app = getApp()
            app.ln(key, str => {
                if (typeof str != 'undefined') {
                    that.setData({
                        string: str
                    })
                }
            }, that.data.params)
        }
    }
})