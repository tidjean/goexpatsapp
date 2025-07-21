// Converted from JS to TS
// TODO: Add proper TypeScript types
// Composant réutilisable pour le champ titre
Component({
    properties: {
        value: {
            type: String,
            value: ''
        },
        type: {
            type: String,
            value: ''
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    methods: {
        handleChange: function (e) {
            // Transmettre l'événement au parent avec le bon field
            this.triggerEvent('change', {
                field: 'title',
                value: e.detail.value,
                originalEvent: e
            });
        }
    }
});
