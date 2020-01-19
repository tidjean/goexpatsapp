var app = getApp();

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
            if (this.data.gal.appid) {
                wx.navigateToMiniProgram({
                    appId: this.data.gal.appid,
                    path: this.data.gal.url,
                })
            } else {
                wx.navigateTo({
                    url: '../' + event.currentTarget.dataset.url
                })
            }
        }
    },
    ready: function() {
        var app = getApp();
        var that = this;
        app.callApi({
            url: 'object=gallery&action=get',
            success: function(res) {
                that.setData({
                    gal: res.data.obj
                });
            }
        })
    }
})