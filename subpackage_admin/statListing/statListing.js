var listingService = require('../../services/listingService.js')
import * as echarts from '../ec-canvas/echarts'

let chart

Page({

    /**
     * Page initial data
     */
    data: {
        graph:null
    },
    initChart(canvas, width, height, dpr) {
        console.log('test', canvas)
        var that = this
        var m = that.data.graph
        chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // new
        });
        canvas.setChart(chart);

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

        chart.setOption(option)
        return chart;
    },

    onLoad: function (options) {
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
    onReady: function () {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function () {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function () {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function () {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function () {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function () {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function () {

    }
})