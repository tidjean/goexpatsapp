// Converted from JS to TS
// TODO: Add proper TypeScript types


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
        fullscreen: {
            type: Boolean,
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
        CustomBar: getApp<IAppOption>().globalData && typeof getApp<IAppOption>().globalData.CustomBar !== 'undefined' ? getApp<IAppOption>().globalData.CustomBar : 0,
        Custom: getApp<IAppOption>().globalData && typeof getApp<IAppOption>().globalData.Custom !== 'undefined' ? getApp<IAppOption>().globalData.Custom : {},
        keyboardHeight: 0,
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
    },

    lifetimes: {
        attached() {
            // Register keyboard height change listener so modal can shrink when keyboard opens
            try {
                // keep a reference to the handler to off it on detach
                // @ts-ignore
                this._keyboardHandler = (res: any) => {
                    const h = (res && res.height) ? res.height : 0;
                    // set keyboard height in px so template can adjust fullscreen height
                    this.setData({ keyboardHeight: h });
                };
                // @ts-ignore
                wx.onKeyboardHeightChange(this._keyboardHandler);
            } catch (e) {
                // noop if API not available
            }
        },
        detached() {
            try {
                // @ts-ignore
                if (this._keyboardHandler) wx.offKeyboardHeightChange(this._keyboardHandler);
            } catch (e) {
                // noop
            }
        }
    }
})
