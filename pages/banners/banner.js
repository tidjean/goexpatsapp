var galleryService = require('../../services/galleryService')
import * as echarts from '../../componants/ec-canvas/echarts';

var barec = null;
Page({

    /**
     * Page initial data
     */
    data: {
        ec: {
            onInit: function (canvas, width, height) {
                barec = echarts.init(canvas,
                    null, {
                        width: width,
                        height: height
                    });
                canvas.setChart(barec);
                return barec;
            }
        }
    },
    initChart(canvas, width, height, dpr) {
        const chart = echarts.init(canvas, null, {
            width: width,
            height: height,
            devicePixelRatio: dpr // 像素
        });
        canvas.setChart(chart);

        var option = {};
        chart.setOption(option);
        return chart;
    },
    /**
     * Lifecycle function--Called when page load
     */
    getData() {
        wx.showLoading({
            title: '加载中...',
        })
        wx.request({
            url: '',
            herder: {
                "content-type": "json"
            },
            success: function (res) {
                var names = []; //类别数组（实际用来盛放y轴坐标值）
                var nums = []; //销量数组（实际用来盛放x坐标值）
                // console.log(app.globalData.type);
                var type = app.globalData.type;
                var title = "";
                if (type == 12) {
                    title = "客户端错误个数";
                    for (var i = 0; i < res.data.msg.length; i++) {
                        names.push(res.data.msg[i].LastTime.substring(0,
                            5)); //挨个取出类别并填入类别数组
                    }
                    for (var i = 0; i < res.data.msg.length; i++) {
                        nums.push(res.data.msg[i].ClientErrorCount); //挨个取出类别并填入类别数组
                    }
                }
                if (type == 13) {
                    title = "WEB端错误个数";
                    for (var i = 0; i < res.data.msg.length; i++) {
                        names.push(res.data.msg[i].LastTime.substring(0,
                            5)); //挨个取出类别并填入类别数组
                    }
                    for (var i = 0; i < res.data.msg.length; i++) {
                        nums.push(res.data.msg[i].WebErrorCount); //挨个取出类别并填入类别数组
                    }
                }

                
                wx.hideLoading();
            },
            fail: function (res) {},
            complete: function (res) {},
        })
    },
    onLoad: function (options) {
        galleryService.getBanner(banner => {
            that.setData({
                banner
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