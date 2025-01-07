// componants/input/inputGo.js
Component({
    /**
     * Component properties
     */
    properties: {
        mandatory: Boolean,
        placeholder: String,
        value: String,
        type: String,
        icone: String,
        disable: Boolean,
        textarea: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        ShowPlaceHolder: true,
        placeholder: ''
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
