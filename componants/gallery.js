// componants/gallery.js
Component({
    /**
     * Component properties
     */
    properties: {
        gal: Object
    },

    /**
     * Component initial data
     */
    data: {
        gal: {}
    },

    /**
     * Component methods
     */
    methods: {
        goTo: function(event) {
            var that = this;
            console.log(this.data.gal)
            if (this.data.gal.appid) {
                console.log('addWITHappid');
                wx.navigateToMiniProgram({
                    appId: this.data.gal.appid,
                    path: this.data.gal.url,
                })
            } else {
                console.log('addWITHappid');
                wx.navigateTo({
                    url: '../' + event.currentTarget.dataset.url
                })
            }
        }
    },
    ready: function() {
        var app = getApp();
        var that = this;
        wx.request({
            url: app.globalData.urlApi + 'api.php?object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        })
    }
})