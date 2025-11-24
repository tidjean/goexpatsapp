import * as classifiedService from '../../services/classifiedService';
const app = getApp<IAppOption>();

Component({
    /**
     * 组件的属性列表
     */
    properties: {
        value: {
            type: String,
            value: ''
        },
        items: {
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
        selectedType: '',
        displayValue: ''
    },

    observers: {
        'value': function (newValue: string) {
            if (newValue !== this.data.selectedType) {
                this.setData({
                    selectedType: newValue || ''
                });
                this.updateDisplayValue(newValue);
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
            this.updateDisplayValue(value);

            this.triggerEvent('change', {
                field: 'jr_typeclas',
                value: value
            });
        },

        updateDisplayValue(value: string) {
            const items = this.data.items;
            const selectedItem = items.find((item: any) => item.value === value);
            const displayValue = selectedItem ? selectedItem.text : '';

            this.setData({
                displayValue: displayValue
            });
        }
    },
    ready() {
        const that = this;
        classifiedService.getClassifiedType(types => {
            let s = wx.getStorageSync('dataPost')

            if (typeof s.jr_typeclas != 'undefined' && s.jr_typeclas !== '') {
                for (let i = 0; i < types.length; i++) {
                    if (s.jr_typeclas === types[i].value) {
                        types[i].checked = true
                    }
                }
            }

            that.setData({
                items: types,
            });
        });
    }
});
