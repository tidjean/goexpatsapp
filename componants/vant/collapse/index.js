Component({
  externalClasses: ['custom-class'],
  
  properties: {
    value: {
      type: Array,
      value: []
    },
    accordion: {
      type: Boolean,
      value: false
    },
    border: {
      type: Boolean,
      value: true
    }
  },

  data: {
    
  },

  methods: {
    switch(event) {
      const { name, expanded } = event.detail;
      const { accordion, value } = this.data;
      
      if (!accordion) {
        if (expanded) {
          value.push(name);
        } else {
          const index = value.indexOf(name);
          if (index !== -1) {
            value.splice(index, 1);
          }
        }
      } else {
        this.setData({
          value: expanded ? [name] : []
        });
      }
      
      this.triggerEvent('input', this.data.value);
      this.triggerEvent('change', this.data.value);
    }
  }
});
