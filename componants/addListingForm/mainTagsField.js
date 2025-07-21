// Composant réutilisable pour le champ tags principaux
Component({
  properties: {
    mainTags: {
      type: Array,
      value: []
    },
    subTags: {
      type: Array,
      value: []
    },
    displayValue: {
      type: String,
      value: ''
    },
    showModal: {
      type: Boolean,
      value: false
    },
    ln: {
      type: Object,
      value: {}
    }
  },

  data: {},

  methods: {
    mainTagChange(e) {
      this.triggerEvent('maintagchange', e);
    },
    
    selectSubTag(e) {
      this.triggerEvent('subtagselect', e);
    }
  }
});
