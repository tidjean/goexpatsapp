// Converted from JS to TS
// TODO: Add proper TypeScript types
// Composant réutilisable pour le champ introtext
Component({
    properties: {
        value: {
            type: String,
            value: ''
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        }
    },
    methods: {
        handleChange: function (e) {
            this.triggerEvent('change', {
                field: 'introtext',
                value: e.detail.value,
                originalEvent: e
            });
        }
    }
});
