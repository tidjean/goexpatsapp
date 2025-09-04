import * as listingService from '../../services/listingService';

Component({
    /**
     * 组件的属性列表
     */
    properties: {
        value: {
            type: Object,
            value: null
        },
        ln: {
            type: Object,
            value: {}
        },
        CustomBar: {
            type: Number,
            value: 0
        },
        results: {
            type: Array,
            value: []
        }
    },

    /**
     * 组件的初始数据
     */
    data: {
        selectedPlace: null,
        displayContent: false,
        results: []
    },

    observers: {
        'value': function (newValue: any) {
            if (newValue !== this.data.selectedPlace) {
                this.setData({
                    selectedPlace: newValue
                });
            }
        }
    },

    /**
     * 组件的方法列表
     */
    methods: {
        showContent() {
            console.log('showContent');
            this.setData({
                displayContent: true
            });
            this.triggerEvent('showcontent');
        },

        hideContent() {
            this.setData({
                displayContent: false
            });
        },

        selectListing(e: WechatMiniprogram.BaseEvent) {
            const value = e.currentTarget.dataset.val;
            console.log('EventPlaceField selectListing called with:', value);
            
            this.setData({
                selectedPlace: value,
                displayContent: false
            });

            // Ensure we pass the complete place object with location data
            console.log('Triggering event place change with value:', value);
            this.triggerEvent('change', {
                field: 'ref',
                value: value
            });
        },

        createPlace() {
            this.triggerEvent('createplace');
        },

        pin() {
            this.triggerEvent('pin');
        },

        // searchPlace(e: WechatMiniprogram.Input) {
        //     const query = e.detail.value;
        //     this.triggerEvent('search', {
        //         query: query
        //     });
        // }
        searchPlace(e: WechatMiniprogram.Input) {
            var that = this
            listingService.search(e.detail.value, results => {
                var r = results['places']
                that.setData({
                    results: r,
                    query: e.detail.value
                })
            })
        },
    }
});
