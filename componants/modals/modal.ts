// Converted from JS to TS
// TODO: Add proper TypeScript types

var app = getApp()

Component({
    options: {
        multipleSlots: true
	},
    /**
     * Component properties
     */
    properties: {
        showModal:{
            type:Boolean,
            default: false
        },
        noFooter: {
            type:Boolean,
            default:true
        },
        noClose: {
            type:Boolean,
            default:false
        },
        noPadding: {
            type: Boolean,
            default: false
        },
        title: String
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
        hideModal() {
            if (!this.data.noClose){
                this.setData({
                    showModal: false
                })
            }
        },
    }
})
