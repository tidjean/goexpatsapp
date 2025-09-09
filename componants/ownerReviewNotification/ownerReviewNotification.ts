// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/ownerReviewNotification.js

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
        CustomBar: getApp<IAppOption>().globalData.CustomBar,
    },

    /**
     * Component methods
     */
    methods: {
        ask(){
            wx.requestSubscribeMessage({
                tmplIds: [getApp<IAppOption>().globalData.subscription['comment_received']]
            })
        }
    }
})
