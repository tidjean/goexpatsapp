Component({
    /**
     * 组件的属性列表
     */
    properties: {
        value: {
            type: String,
            value: 'single'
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
        selectedType: 'single'
    },

    observers: {
        'value': function(newValue: string) {
            if (newValue !== this.data.selectedType) {
                this.setData({
                    selectedType: newValue || 'single'
                });
            }
        }
    },

    /**
     * 组件的方法列表
     */
    methods: {
        onTypeChange(e: WechatMiniprogram.RadioGroupChange) {
            const value = e.detail.value;
            this.setData({
                selectedType: value
            });
            
            this.triggerEvent('change', {
                field: 'jr_multidayevent',
                value: value
            });
        },
        onTypeChangeLabel(e: WechatMiniprogram.BaseEvent) {
            const value = e.currentTarget.dataset.value;
            this.setData({
                selectedType: value
            });
            
            this.triggerEvent('change', {
                field: 'jr_multidayevent',
                value: value
            });
        }
    }
});
