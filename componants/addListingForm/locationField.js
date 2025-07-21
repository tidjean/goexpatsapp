// Composant réutilisable pour le champ localisation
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
      value: {}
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

  data: {},

  methods: {
    locationSwitch(e) {
      const location = e.currentTarget.dataset.location;
      this.triggerEvent('locationchange', { location, value: e.detail.value });
    },
    
    mapChange(e) {
      this.triggerEvent('mapchange', e);
    },
    
    addressChange(e) {
      const field = e.currentTarget.dataset.field;
      this.triggerEvent('addresschange', { field, value: e.detail.value });
    },
    
    getAddress() {
      this.triggerEvent('getaddress');
    }
  }
});
