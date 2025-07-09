Component({
  externalClasses: ['custom-class'],
  
  properties: {
    info: {
      type: null,
      observer: 'setData'
    },
    name: String,
    size: String,
    color: String,
    customStyle: String,
    classPrefix: {
      type: String,
      value: 'van-icon'
    }
  },

  methods: {
    onClick() {
      this.triggerEvent('click');
    },

    setData() {
      this.setData({
        isImageName: this.data.name.indexOf('/') !== -1
      });
    }
  }
});
