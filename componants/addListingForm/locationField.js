// Composant réutilisable pour la localisation
Component({
    properties: {
        delivery: {
            type: Boolean,
            value: false
        },
        physicalStore: {
            type: Boolean,
            value: false
        },
        showMap: {
            type: Boolean,
            value: false
        },
        map: {
            type: Object,
            value: { lat: 0, long: 0, scale: 18 }
        },
        localAddress: {
            type: String,
            value: ''
        },
        englishAddress: {
            type: String,
            value: ''
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    methods: {
        onLocationSwitch(e) {
            const location = e.currentTarget.dataset.location;
            const checked = e.detail.value;
            this.triggerEvent('locationchange', {
                location: location,
                checked: checked,
                originalEvent: e
            });
        },
        onMapChange(e) {
            this.triggerEvent('mapchange', {
                region: e.detail,
                originalEvent: e
            });
        },
        onAddressInput(e) {
            const field = e.currentTarget.dataset.field;
            this.triggerEvent('addresschange', {
                field: field,
                value: e.detail.value,
                originalEvent: e
            });
        },
        getAddressFromPin() {
            this.triggerEvent('getaddress');
        }
    }
});
