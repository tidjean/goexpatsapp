// Converted from JS to TS
// TODO: Add proper TypeScript types

// Composant réutilisable pour le champ titre
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function(newVal) {
                this.setData({
                    inputValue: newVal || ''
                });
            }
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
    
    data: {
        inputValue: ''
    },
    methods: {
        handleChange(e: any) {
            // Transmettre l'événement au parent avec le bon field
            this.triggerEvent('change', {
                field: 'title',
                value: e.detail.value,
                originalEvent: e
            });
        }
    }
});
