// Converted from JS to TS
// TODO: Add proper TypeScript types
// Composant réutilisable pour le champ prix
Component({
    properties: {
        value: {
            type: String,
            value: ''
        },
        field: {
            type: String,
            value: 'jr_classifiedprice'
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        },
        mandatory: {
            type: Boolean,
            value: false
        }
    },
    methods: {
        handleChange: function (e) {
            this.triggerEvent('change', {
                field: this.data.field,
                value: e.detail.value,
                originalEvent: e
            });
        }
    }
});
