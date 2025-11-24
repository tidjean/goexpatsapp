// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/colorpickerBulle.js
Component({
    /**
     * Component properties
     */
    properties: {
        show: {
            type: Boolean,
            value: false
        },
        color: {
            type: String,
            value: '#000000'
        },
        change: {
            type: null as any,
            value: null
        },
        rpxRatio: {
            type: Number
        }
    },

    /**
     * Component initial data
     */
    data: {
        rpxRatio: 1,
        colorData: {
            //基础色相，即左侧色盘右上顶点的颜色，由右侧的色相条控制
            hueData: {
                colorStopRed: 255,
                colorStopGreen: 0,
                colorStopBlue: 0,
            },
            //选择点的信息（左侧色盘上的小圆点，即你选择的颜色）
            pickerData: {
                // x: 0, //选择点x轴偏移量
                // y: 480, //选择点y轴偏移量
                // red: 0,
                // green: 0,
                // blue: 0,
                hex: '#000000'
            }
        }
    },

    /**
     * Component methods
     */
    methods: {
        onClose() {
            this.setData({
                show: false
            })
        },
        change1(e) {
            const that = this
            that.setData({
                colorData: e.detail.colorData
            })
            that.data.change(e)
        }
    },
    ready() {
        const that = this
        let colorData = that.data.colorData
        colorData.pickerData.hex = that.data.color
        that.setData({
            colorData
        })


    }
})