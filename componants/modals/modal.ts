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
        lockScroll: {
            type: Boolean,
            default: false
        },
        keyboardHeight: {
            type: Number,
            default: 0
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
        keyboardHeightRaw: 0,
        keyboardHeightEffective: 0,
        dialogHeight: 0,
        dialogStyle: '',
        screenHeight: 0,
        windowHeight: 0,
        _polling: false,
    },

    observers: {
        showModal(newVal: boolean) {
            this.logModal('showModal', { value: newVal, showModal: newVal, fullscreen: this.data.fullscreen });
            if (newVal) {
                this.refreshDialogLayout(this.data.keyboardHeightRaw);
                if (this.data.fullscreen) {
                    this.startViewportPoll();
                }
            } else {
                this.stopViewportPoll();
            }
        },
        fullscreen(newVal: boolean) {
            this.logModal('fullscreen', { value: newVal, showModal: this.data.showModal, fullscreen: newVal });
            if (this.data.showModal) {
                this.refreshDialogLayout(this.data.keyboardHeightRaw);
            }
            if (newVal && this.data.showModal) {
                this.startViewportPoll();
            } else if (!newVal) {
                this.stopViewportPoll();
            }
        },
        keyboardHeight(newVal: number) {
            this.logModal('keyboardHeightProp', {
                value: newVal,
                showModal: this.data.showModal,
                fullscreen: this.data.fullscreen
            });
            if (this.data.showModal && this.data.fullscreen) {
                this.refreshDialogLayout(newVal || 0);
            }
        }
    },

    /**
     * Component methods
     */
    methods: {
        hideModal() {
            if (!this.data.noClose){
                this.logModal('hideModal', { trigger: 'tap' });
                this.setData({
                    showModal: false
                })
            } else {
                this.logModal('hideModalBlocked', { trigger: 'tap' });
            }
        },
        logModal(reason: string, extra: Record<string, unknown> = {}) {
            try {
                const showModal = typeof extra.showModal === 'boolean' ? extra.showModal : this.data.showModal;
                const fullscreen = typeof extra.fullscreen === 'boolean' ? extra.fullscreen : this.data.fullscreen;
                if (!showModal || !fullscreen) {
                    return;
                }
                const pages = getCurrentPages ? getCurrentPages() : [];
                const page = pages.length ? pages[pages.length - 1] : null;
                const route = page && (page.route || page.__route__);
                const pageType = page && page.data ? page.data.type : undefined;
                const stepModal = page && page.data ? page.data.stepModal : undefined;
                const field =
                    page && page.data && page.data.fields && typeof page.data.stepModal === 'number'
                        ? page.data.fields[page.data.stepModal]
                        : undefined;
                console.log('[modal]', reason, {
                    showModal,
                    fullscreen,
                    CustomBar: this.data.CustomBar,
                    route,
                    pageType,
                    stepModal,
                    field,
                    ...extra
                });
            } catch (e) {
                // noop
            }
        },
        refreshDialogLayout(keyboardHeightRaw: number) {
            let windowHeight = this.data.windowHeight;
            let screenHeight = this.data.screenHeight;
            try {
                const info = wx.getSystemInfoSync();
                windowHeight = info.windowHeight || windowHeight;
                screenHeight = info.screenHeight || screenHeight;
            } catch (e) {
                // noop
            }

            const cb = this.data.CustomBar || 0;
            const kbFromWindow = (screenHeight && windowHeight) ? Math.max(0, screenHeight - windowHeight) : 0;
            let keyboardHeightEffective = keyboardHeightRaw;
            let keyboardSource = 'keyboardEvent';
            if (kbFromWindow > 0) {
                if (keyboardHeightRaw <= 0) {
                    keyboardHeightEffective = kbFromWindow;
                    keyboardSource = 'windowHeight';
                } else {
                    const diff = Math.abs(kbFromWindow - keyboardHeightRaw);
                    if (diff <= 30) {
                        keyboardHeightEffective = kbFromWindow;
                        keyboardSource = 'windowHeightMatch';
                    } else {
                        keyboardHeightEffective = Math.min(keyboardHeightRaw, kbFromWindow);
                        keyboardSource = 'windowHeightClamp';
                    }
                }
            }
            const useWindowHeight = !!(screenHeight && windowHeight && windowHeight < screenHeight - 20);
            if (keyboardHeightEffective <= 0) {
                try {
                    const appGlobal = getApp<IAppOption>() && getApp<IAppOption>().globalData ? getApp<IAppOption>().globalData : null;
                    const cachedHeight = appGlobal && typeof appGlobal.keyboardHeight === 'number' ? appGlobal.keyboardHeight : 0;
                    const cachedAt = appGlobal && typeof appGlobal.keyboardHeightAt === 'number' ? appGlobal.keyboardHeightAt : 0;
                    if (cachedHeight > 0 && cachedAt && (Date.now() - cachedAt) < 3000) {
                        keyboardHeightEffective = cachedHeight;
                        keyboardSource = 'globalCache';
                    }
                } catch (e) {
                    // noop
                }
            }

            const baseHeight = (useWindowHeight && windowHeight) ? windowHeight : screenHeight;
            const dialogHeight = Math.max(0, (baseHeight || 0) - cb - keyboardHeightEffective);
            let dialogStyle = '';
            // Always set explicit height to avoid transform/viewport quirks.
            dialogStyle = `top:${cb}px;height:${Math.max(0, dialogHeight)}px;bottom:auto;`;

            this.setData({
                keyboardHeightRaw,
                keyboardHeightEffective,
                dialogHeight,
                dialogStyle,
                screenHeight,
                windowHeight
            });

            this.logModal('layout', {
                keyboardHeightRaw,
                keyboardHeightEffective,
                kbFromWindow,
                dialogHeight,
                dialogStyle,
                keyboardSource,
                useWindowHeight,
                screenHeight,
                windowHeight
            });
        }
        ,
        startViewportPoll() {
            if (this.data._polling) return;
            this.setData({ _polling: true });
            let ticks = 0;
            const poll = () => {
                if (!this.data._polling) return;
                this.refreshDialogLayout(this.data.keyboardHeightRaw);
                ticks += 1;
                if (ticks < 20) {
                    setTimeout(poll, 200);
                } else {
                    this.setData({ _polling: false });
                }
            };
            setTimeout(poll, 200);
        },
        stopViewportPoll() {
            if (this.data._polling) {
                this.setData({ _polling: false });
            }
        }
    },

    lifetimes: {
        attached() {
            // Register keyboard height change listener so modal can shrink when keyboard opens
            try {
                // keep a reference to the handler to off it on detach
                // @ts-ignore
                this._keyboardHandler = (res: any) => {
                    const h = (res && res.height) ? res.height : 0;
                    this.logModal('keyboardHeightChange', {
                        height: h,
                        duration: res && typeof res.duration !== 'undefined' ? res.duration : undefined
                    });
                    this.refreshDialogLayout(h);
                };
                // @ts-ignore
                wx.onKeyboardHeightChange(this._keyboardHandler);
            } catch (e) {
                // noop if API not available
            }

            try {
                // @ts-ignore
                this._resizeHandler = (res: any) => {
                    const size = res && res.size ? res.size : {};
                    const windowHeight = typeof size.windowHeight === 'number' ? size.windowHeight : this.data.windowHeight;
                    const screenHeight = typeof size.screenHeight === 'number' ? size.screenHeight : this.data.screenHeight;
                    this.setData({ windowHeight, screenHeight });
                    this.logModal('windowResize', { windowHeight, screenHeight });
                    this.refreshDialogLayout(this.data.keyboardHeightRaw);
                };
                // @ts-ignore
                wx.onWindowResize(this._resizeHandler);
            } catch (e) {
                // noop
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

            this.logModal('attachedInit', {
                initialKeyboardHeightRaw: this.data.keyboardHeightRaw
            });
            this.refreshDialogLayout(this.data.keyboardHeightRaw || 0);
            this.logModal('attached');
        },
        detached() {
            try {
                // @ts-ignore
                if (this._keyboardHandler) wx.offKeyboardHeightChange(this._keyboardHandler);
                // @ts-ignore
                if (this._resizeHandler) wx.offWindowResize(this._resizeHandler);
                this.logModal('detached');
            } catch (e) {
                // noop
            }
        }
    }
})
