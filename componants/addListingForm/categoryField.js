// Composant réutilisable pour le champ catégorie
Component({
  properties: {
    value: {
      type: String,
      value: ''
    },
    categories: {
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
    selectCategory(e) {
      const category = e.currentTarget.dataset.category;
      this.triggerEvent('change', { category });
    }
  }
});
