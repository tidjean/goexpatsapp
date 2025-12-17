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
            const normalize = (v: string) => (v || '').replace(/^\*+|\*+$/g, '');
            const normalized = normalize(newValue);
            if (normalized !== this.data.selectedType) {
                this.setData({
                    selectedType: normalized || ''
                });
                this.updateDisplayValue(normalized);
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
            let s = wx.getStorageSync('dataPost') || {};
            const normalize = (v: string) => (v || '').replace(/^\*+|\*+$/g, '');

            if (typeof s.jr_typeclas != 'undefined' && s.jr_typeclas !== '') {
                const stored = normalize(s.jr_typeclas);
                for (let i = 0; i < types.length; i++) {
                    if (stored === types[i].value) {
                        types[i].checked = true;
                    }
                }
            }

            that.setData({
                items: types,
            });
        });
    }
});
