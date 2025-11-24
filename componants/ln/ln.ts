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
            const that = this
            const app = getApp()

            // Determine new key/params from observer argument directly to avoid
            // reading stale values from `that.data` immediately after setData
            let newKey: any = that.data.key
            let newParams: any = that.data.params || []

            if (typeof e === 'string') {
                newKey = e
                that.setData({ key: e })
            } else {
                newParams = e
                that.setData({ params: e })
            }

            // Ensure params is an array (ln expects an array or empty array)
            if (!Array.isArray(newParams)) newParams = [newParams]

            if (!app || typeof app.ln !== 'function') {
                return
            }

            // Call translation helper with the resolved key and params
            try {
                app.ln(newKey, (str: any) => {
                    if (typeof str !== 'undefined') {
                        that.setData({ string: str })
                    }
                }, newParams)
            } catch (err) {
                // ignore errors silently here
            }
        }
    }
})