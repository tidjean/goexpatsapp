// componants/art.js
Component({
  /**
   * Component properties
   */
  properties: {
    art: Object,
    index: {
      type: Boolean,
      value: false
    },
  },

  /**
   * Component initial data
   */
  data: {
    art: {}
  },

  /**
   * Component methods
   */
  methods: {
    goToArt: function (event) {
      wx.navigateTo({
        url: '../arts/art?id=' + event.currentTarget.dataset.id
      })
    },
    showFullImage() {
        wx.previewImage({
            urls: [this.data.art.img] // 需要预览的图片http链接列表 
        })
    }
  }
})