// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/formComponant.js
Component({
    /**
     * Component properties
     */
    behaviors: ['wx://form-field'],
    properties: {
        // type: String,
        // icone: String,
        // label: String,
        // value: String,
        // name: String,
        // placeholder: String,
        input: Object,
    },

    /**
     * Component initial data
     */
    data: {
        // type: '',
        // icone: '',
        // label: '',
        // value: '',
        // name: '',
        // placeholder: '',
        input: Object
    },

    /**
     * Component methods
     */
    methods: {
        getInputValue(e) {
            this.setData({
                value: e.detail.value // behaviors: ['wx://form-field']里面就有设置value属性，所以我们可以直接拿来设置value
            })
        }
    }
})
