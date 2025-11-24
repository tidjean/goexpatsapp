import * as listingService from '../../services/listingService';
import { userService } from '../../services/userService';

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

            this.setData({
                selectedPlace: value,
                displayContent: false
            });

            // Ensure we pass the complete place object with location data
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
            const that = this
            listingService.search(e.detail.value, results => {
                console.log(results)
                let r = results['places']
                that.setData({
                    results: r,
                    query: e.detail.value
                })
            })
        },
    },
    ready() {
        //get the content of the user if is not admin
        const that = this
        userService.getUser((userData: any) => {
            that.setData({
                user: userData
            })
            console.log('is Admin:', userService.isAdmin())
            if (!userService.isAdmin()) {
                userService.getContent(userData.id, (content: any) => {
                    console.log('content', content)
                    that.setData({
                        results: content['entries']['places'] || []
                    })
                });
            }
        });
    }

});
