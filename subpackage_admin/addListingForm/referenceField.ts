Component({
    /**
     * 组件的属性列表
     */
    properties: {
        value: {
            type: String,
            value: ''
        },
        ln: {
            type: Object,
            value: {}
        }
    },

    /**
     * 组件的初始数据
     */
    data: {
        localValue: ''
    },

    observers: {
        'value': function(newValue: string) {
            if (newValue !== this.data.localValue) {
                this.setData({
                    localValue: newValue || ''
                });
            }
        }
    },

    /**
     * 组件的方法列表
     */
    methods: {
        onInput(e: WechatMiniprogram.Input) {
            const value = e.detail.value;
            this.setData({
                localValue: value
            });
            
            this.triggerEvent('change', {
                field: 'jr_reference',
                value: value
            });
        },

        onGetInfo() {
            this.triggerEvent('getinfo', {
                field: 'jr_reference',
                value: this.data.localValue
            });
        }
    }
});
