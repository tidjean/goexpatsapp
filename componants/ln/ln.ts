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

            // The language service expects `params` to be an array-of-arrays
            // (each entry corresponds to replacement values for a key). If the
            // caller passed a simple array of values (e.g. ['Tianjin']), wrap
            // it into an array-of-arrays so `%d` replacements use the full
            // string instead of its individual characters.
            let paramsArg: any = newParams;
            if (!Array.isArray(newParams[0])) {
                paramsArg = [newParams];
            }

            if (!app || typeof app.ln !== 'function') {
                return
            }

            // Call translation helper with the resolved key and params
            try {
                app.ln(newKey, (str: any) => {
                        if (typeof str !== 'undefined') {
                            that.setData({ string: str })
                        }
                    }, paramsArg)
            } catch (err) {
                // ignore errors silently here
            }
        }
    }
})