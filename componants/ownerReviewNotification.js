// componants/ownerReviewNotification.js
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        showNoNotification: {
			type: Boolean,
			value: false
		},
        askNotification: {
			type: Boolean,
			value: false
		},
    },

    /**
     * Component initial data
     */
    data: {
        CustomBar: app.globalData.CustomBar,
    },

    /**
     * Component methods
     */
    methods: {
        ask(){
            wx.requestSubscribeMessage({
                tmplIds: [app.globalData.subscription['comment_received']],
                complete: function (res) {
                    console.log(res)
                }
            })
        }
    }
})
