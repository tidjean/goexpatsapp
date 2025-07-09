Component({
  externalClasses: ['custom-class'],
  
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    type: {
      type: String,
      value: 'single'
    },
    title: {
      type: String,
      value: ''
    },
    color: {
      type: String,
      value: '#1989fa'
    },
    minDate: {
      type: Number,
      value: new Date().getTime()
    },
    maxDate: {
      type: Number,
      value: new Date().getTime() + 6 * 30 * 24 * 60 * 60 * 1000
    },
    defaultDate: {
      type: null,
      value: null
    },
    rowHeight: {
      type: Number,
      value: 64
    },
    formatter: {
      type: null,
      value: null
    },
    showMark: {
      type: Boolean,
      value: true
    },
    showTitle: {
      type: Boolean,
      value: true
    },
    showConfirm: {
      type: Boolean,
      value: true
    },
    showSubtitle: {
      type: Boolean,
      value: true
    },
    safeAreaInsetBottom: {
      type: Boolean,
      value: true
    }
  },

  data: {
    subtitle: '',
    currentDate: null
  },

  methods: {
    onOpen() {
      this.triggerEvent('open');
    },

    onClose() {
      this.triggerEvent('close');
    },

    onConfirm() {
      this.triggerEvent('confirm', this.data.currentDate);
    },

    onSelect(event) {
      const { date } = event.detail;
      this.setData({ currentDate: date });
      this.triggerEvent('select', date);
    },

    onUnselect(event) {
      const { date } = event.detail;
      this.triggerEvent('unselect', date);
    }
  }
});
