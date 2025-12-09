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

            // Ensure CustomBar is populated from a sane source when component is attached.
            // Sometimes the component is initialized before the page sets its data, so fall
            // back to scanning the current pages stack or `getApp().globalData` to find
            // a non-zero CustomBar value.
            try {
                let cb = this.data.CustomBar;
                // If current value is falsy or zero, try to find a better value
                if (!cb || cb === 0) {
                    // Prefer the app-level global value when available and non-zero
                    const appGlobal = getApp<IAppOption>() && getApp<IAppOption>().globalData ? getApp<IAppOption>().globalData : null;
                    if (appGlobal && typeof appGlobal.CustomBar !== 'undefined' && appGlobal.CustomBar && appGlobal.CustomBar !== 0) {
                        cb = appGlobal.CustomBar;
                    } else {
                        // Otherwise, walk the pages stack (most-recent first) looking for a page
                        // that has a CustomBar > 0 in its data.
                        const pages = getCurrentPages ? getCurrentPages() : [];
                        for (let i = pages.length - 1; i >= 0; i--) {
                            const p = pages[i];
                            if (p && p.data && p.data.CustomBar && p.data.CustomBar !== 0) {
                                cb = p.data.CustomBar;
                                break;
                            }
                        }
                    }
                }

                if (cb && cb !== 0) {
                    this.setData({ CustomBar: cb });
                }
            } catch (e) {
                // noop - never throw from component attach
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
