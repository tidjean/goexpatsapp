// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/bulle/bulle.js
Component({
    /**
     * Component properties
     */
    properties: {
        title1: {
            type: String,
            value: '',
            observer: 'changeT'
        },
        title2: {
            type: String,
            value: '',
            observer: 'changeT'
        },
        params1: {
            type: Array,
            value: [],
            observer: 'changeT'
        },
        params2: {
            type: Array,
            value: [],
            observer: 'changeT'
        },
        padding: Boolean,
        nospace: {
            type: Boolean,
            value: false
        },
        mandatory: {
            type: Boolean,
            value: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        t1: '',
        t2: ''
    },

    /**
     * Component methods
     */
    methods: {
        changeT() {
            const that = this
            let app = getApp()
            app.ln([this.data.title1, this.data.title2], strs => {
                that.setData({
                    t1: strs[0],
                    t2: strs[1]
                })
            }, [this.data.params1, this.data.params2])
        }
    },
})
