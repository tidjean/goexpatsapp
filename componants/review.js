// componants/review.js
Component({
  /**
   * Component properties
   */
  properties: {
    art: Object,
    comment: Boolean
  },

  /**
   * Component initial data
   */
  data: {
    art: {},
    comment: 0
  },

  /**
   * Component methods
   */
  methods: {
    showPicures: function() {
      var urls = [];
      this.data.art.pictures.forEach(function (e, i) {
        // http simple, not https
        urls.push(e);
      });
      wx.previewImage({
        current: '', // 当前显示图片的http链接
        urls: urls // 需要预览的图片http链接列表 
      })
    }
  }
})