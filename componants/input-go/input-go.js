// Composant input personnalisé input-go
Component({
    properties: {
        type: {
            type: String,
            value: 'text'
        },
        placeholder: {
            type: String,
            value: ''
        },
        value: {
            type: String,
            value: ''
        },
        disable: {
            type: Boolean,
            value: false
        },
        mandatory: {
            type: Boolean,
            value: false
        },
        field: {
            type: String,
            value: ''
        },
        icone: {
            type: String,
            value: ''
        },
        style: {
            type: String,
            value: ''
        }
    },
    methods: {
        onInput(e) {
            this.triggerEvent('input', {
                field: this.data.field,
                value: e.detail.value,
                originalEvent: e
            });
        },
        onChange(e) {
            this.triggerEvent('change', {
                field: this.data.field,
                value: e.detail.value,
                originalEvent: e
            });
        },
        onTap(e) {
            this.triggerEvent('tap', {
                field: this.data.field,
                originalEvent: e
            });
        }
    }
});
