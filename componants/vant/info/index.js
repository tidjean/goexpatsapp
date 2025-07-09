Component({
  externalClasses: ['custom-class'],
  
  properties: {
    info: {
      type: null,
      value: ''
    }
  },

  data: {
    
  },

  methods: {
    onClick() {
      this.triggerEvent('click');
    }
  }
});
