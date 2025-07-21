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
        placeholder: {
            type: String,
            value: '',
            observer: function(newVal: string) {
                if (newVal == null || newVal == undefined) {
                    this.setData({ placeholder: '' });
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
        inputPlaceholder: ''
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
            this.setData({
                height: res[0].height
            })
        })
    }
})
