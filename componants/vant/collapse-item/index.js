Component({
  externalClasses: ['custom-class'],
  
  properties: {
    name: {
      type: String,
      value: ''
    },
    title: {
      type: String,
      value: ''
    },
    icon: {
      type: String,
      value: ''
    },
    disabled: {
      type: Boolean,
      value: false
    },
    clickable: {
      type: Boolean,
      value: true
    },
    border: {
      type: Boolean,
      value: true
    },
    isLink: {
      type: Boolean,
      value: true
    }
  },

  data: {
    expanded: false,
    animation: null
  },

  methods: {
    onClick() {
      if (this.data.disabled) return;
      
      const { expanded } = this.data;
      this.setData({ expanded: !expanded });
      
      const parent = this.getRelationNodes('../collapse/index')[0];
      if (parent) {
        parent.switch({
          detail: {
            name: this.data.name,
            expanded: !expanded
          }
        });
      }
    },

    setExpanded(expanded) {
      this.setData({ expanded });
    }
  },

  relations: {
    '../collapse/index': {
      type: 'parent'
    }
  }
});
