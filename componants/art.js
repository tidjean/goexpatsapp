// componants/art.js
Component({
  /**
   * Component properties
   */
  properties: {
    art: Object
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
  }
})