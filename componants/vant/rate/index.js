Component({
  externalClasses: ['custom-class'],
  
  properties: {
    value: {
      type: Number,
      value: 0
    },
    readonly: {
      type: Boolean,
      value: false
    },
    disabled: {
      type: Boolean,
      value: false
    },
    allowHalf: {
      type: Boolean,
      value: false
    },
    size: {
      type: Number,
      value: 20
    },
    icon: {
      type: String,
      value: 'star'
    },
    voidIcon: {
      type: String,
      value: 'star-o'
    },
    color: {
      type: String,
      value: '#ffd21e'
    },
    voidColor: {
      type: String,
      value: '#c7c7c7'
    },
    disabledColor: {
      type: String,
      value: '#bdbdbd'
    },
    count: {
      type: Number,
      value: 5
    },
    gutter: {
      type: Number,
      value: 4
    },
    touchable: {
      type: Boolean,
      value: true
    }
  },

  data: {
    innerValue: 0
  },

  methods: {
    onSelect(event) {
      const { score } = event.currentTarget.dataset;
      if (!this.data.disabled && !this.data.readonly) {
        this.setData({ innerValue: score });
        this.triggerEvent('input', score);
        this.triggerEvent('change', score);
      }
    },

    onTouchMove(event) {
      if (!this.data.touchable) return;
      
      const { touches } = event;
      if (!touches[0]) return;
      
      // Handle touch move logic here
    }
  },

  observers: {
    value(val) {
      this.setData({ innerValue: val });
    }
  }
});
