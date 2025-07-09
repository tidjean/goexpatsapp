// Converted from JS to TS
// TODO: Add proper TypeScript types

var userService = require('../../services/userService')
var listingService = require('../../services/listingService.js')

let statChart

Page({

    /**
     * Page initial data
     */
    data: {
        graph: null
    },
    initChart(canvas, width, height, dpr) {
        var that = this
        var m = that.data.graph
        statChart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // new
        });
        canvas.setChart(statChart);

        var series = [{
            name: 'NB views',
            type: 'line',
            smooth: true,
            data: m.values
        }]

        var option = {
            title: {
                text: m.title,
            },
            tooltip: {
                trigger: 'axis'
            },
            legend: {
                data: ['Views']
            },
            toolbox: {
                show: true,
                feature: {
                    saveAsImage: {
                        show: true
                    }
                }
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxis
            },
            yAxis: {
                type: 'value'
            },
            series
        };

        statChart.setOption(option)
        return statChart;
    },

    onLoad(options) {
        var that = this
        var id = options.id
        listingService.getStats(id, res => {
            that.setData({
                graph: res.graph,
                total_views: res.total_views,
                created: res.created,
                uniq_users: res.uniq_users,
                ec: {
                    onInit: that.initChart
                }
            })
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})