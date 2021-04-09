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
                that.setData({
                    string: str
                })
            })
        }
    }
})