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
            var ln = require('/ln.json');
            var ln2 = require('/ln2.json');
            this.setData({
                string: ln.en[key]
            })
        }
    }
})