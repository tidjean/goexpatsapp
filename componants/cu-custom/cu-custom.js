// Converted from JS to TS
// TODO: Add proper TypeScript types
Component({
    /**
     * 组件的一些选项
     */
    options: {
        addGlobalClass: true,
        multipleSlots: true,
    },
    /**
     * 组件的对外属性
     */
    properties: {
        bgColor: {
            type: String,
            default: ''
        },
        isCustom: {
            type: Boolean,
            default: false
        },
        isFull: {
            type: Boolean,
            default: false
        },
        isBack: {
            type: Boolean,
            default: false
        },
        bgImage: {
            type: String,
            default: ''
        },
        noShare: {
            type: Number,
            value: 1
        },
    },
    /**
     * 组件的初始数据
     */
    data: {
        StatusBar: getApp().globalData.StatusBar,
        CustomBar: getApp().globalData.CustomBar,
        Custom: getApp().globalData.Custom,
        showShareMenu: false,
        noHome: true
    },
    /**
     * 组件的方法列表
     */
    methods: {
        BackPage() {
            var pages = getCurrentPages();
            if (pages.length > 1) {
                wx.navigateBack({
                    delta: 1
                });
            }
            else {
                if (pages[0].route != "pages/index/index") {
                    wx.reLaunch({
                        url: '/pages/index/index',
                    });
                }
            }
        },
        toHome() {
            wx.reLaunch({
                url: '/pages/index/index',
            });
        },
        share() {
            if (this.data.noShare == 1) {
                this.setData({
                    showShareMenu: true
                });
            }
        },
        hideModal() {
            this.setData({
                showShareMenu: false
            });
        }
    },
    ready() {
        var that = this;
        var path = getApp().getPath();
        that.setData({
            StatusBar: getApp().globalData.StatusBar,
            CustomBar: getApp().globalData.CustomBar,
            Custom: getApp().globalData.Custom,
            path
        });
    }
});
