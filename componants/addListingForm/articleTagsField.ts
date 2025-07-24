Component({
    /**
     * 组件的属性列表
     */
    properties: {
        value: {
            type: String,
            value: ''
        },
        tags: {
            type: Array,
            value: []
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
        selectedTag: ''
    },

    observers: {
        'value': function(newValue: string) {
            if (newValue !== this.data.selectedTag) {
                this.setData({
                    selectedTag: newValue || ''
                });
            }
        }
    },

    /**
     * 组件的方法列表
     */
    methods: {
        selectTag(e: WechatMiniprogram.BaseEvent) {
            const tag = e.currentTarget.dataset.tag;
            this.setData({
                selectedTag: tag
            });
            
            this.triggerEvent('change', {
                field: 'tag',
                value: tag
            });
        }
    }
});
