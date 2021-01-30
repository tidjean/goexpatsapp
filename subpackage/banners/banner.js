var galleryService = require('../../services/galleryService')
import * as echarts from '../../subpackage/banners/ec-canvas/echarts'

let chart
Page({

    /**
     * Page initial data
     */
    data: {
        ec: {}
    },

    initChart(canvas, width, height, dpr) {
        var that = this
        var m = that.data.banner.data[that.data.currentMonth]

        chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // new
        });
        canvas.setChart(chart);

        var option = {
            title: {
                text: m.title,
                left: 'center'
            },
            color: ["#37A2DA"],
            grid: {
                containLabel: true
            },
            tooltip: {
                show: true,
                trigger: 'axis'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxis
            },
            yAxis: {
                x: 'center',
                type: 'value',
                splitLine: {
                    lineStyle: {
                        type: 'dashed'
                    }
                }
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: m.values
            }]
        };

        chart.setOption(option)
        return chart;
    },
    next() {
        var that = this
        var c = that.data.currentMonth
        if (c < that.data.banner.data.length - 1) {
            c = c + 1
        } else {
            c = 0
        }

        var m = that.data.banner.data[c]

        chart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxis
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: m.values
            }]
        })
        that.setData({
            currentMonth: c,
        })
    },
    previous() {
        var that = this
        var c = that.data.currentMonth
        console.log(c)
        if (c > 0) {
            c = c - 1
        } else {
            c = that.data.banner.data.length - 1
        }
        console.log(c)
        
        var m = that.data.banner.data[c]

        chart.setOption({
            title: {
                text: m.title,
                left: 'center'
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: m.xAxix
            },
            series: [{
                name: 'NB views',
                type: 'line',
                smooth: true,
                data: m.values
            }]
        })
        that.setData({
            currentMonth: c,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function (options) {
        var that = this
        galleryService.getBanner(options.id, banner => {
            this.setData({
                banner,
                currentMonth: 0,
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