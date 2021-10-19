var app = getApp()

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
      app.navigate2({
        url: '/pages/arts/art?id=' + event.currentTarget.dataset.id
      })
    },
    showPicuresF: function (e) {
        var index = e.currentTarget.dataset.index
        var urls = []
        this.data.art.pictures.forEach(function (e, i) {
            // http simple, not https
            urls.push(e)
        })
        wx.previewImage({
            current: urls[index], // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    }
  }
})