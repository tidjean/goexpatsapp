import * as ln from '../../services/languageService'

// componants/input/inputGo.js
Component({
    /**
     * Component properties
     */
    properties: {
        mandatory: {
            type: Boolean,
            value: false
        },
        // allow any incoming type (including null) and coerce to string in observer
        placeholder: {
            type: null,
            value: '',
            observer: function(newVal: any) {
                if (newVal == null || newVal == undefined) {
                    this.setData({ placeholder: '' });
                } else if (typeof newVal === 'string') {
                    this.setData({ placeholder: ln._t(newVal) });
                } else {
                    // fallback for non-string values
                    this.setData({ placeholder: String(newVal) });
                }
            }
        },
        value: {
            type: String,
            value: '',
            observer: function(newVal: string) {
                if (newVal == null || newVal == undefined) {
                    this.setData({ value: '' });
                }
            }
        },
        type: {
            type: String,
            value: 'text'
        },
        icone: {
            type: String,
            value: ''
        },
        disable: {
            type: Boolean,
            value: false
        },
        textarea: {
            type: Boolean,
            value: false
        }
    },

    /**
     * Component initial data
     */
    data: {
        ShowPlaceHolder: true,
        // placeholder est géré par les properties
        inputPlaceholder: '',
        height: 0
    },

    /**
     * Component methods
     */
    methods: {
        onFocus() {
            this.setData({
                ShowPlaceHolder: false
            })
        },
        onBlur(e: WechatMiniprogram.InputBlur) {
            this.setData({
                ShowPlaceHolder: true
            })
            this.triggerEvent('blur', e.detail)
        },
        changeValue(e: WechatMiniprogram.Input) {
            this.setData({
                value: e.detail.value
            })
            this.triggerEvent('change', e.detail)
        },
        touchToFocus() {
            //focus on the child element input
            this.selectComponent('.cu-input').focus()
        },
        removePlaceHolder(){
            this.setData({
                ShowPlaceHolder: false
            })
        }
    },
    ready() {
        //get the heigth of the .cu-form-group
        const query = this.createSelectorQuery()
        query.select('.cu-form-group').boundingClientRect()
        query.exec((res) => {
            if (res[0]) {
                this.setData({
                    height: res[0].height
                })
            }
        })
    }
})
