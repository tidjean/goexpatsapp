
Page({
    data: {},

    redirecteMe() {
        var app = getApp()
        console.log(app.globalData.redirectionPath)
        wx.navigateToMiniProgram({
            appId: 'wx57d2f234802d3fda',
            path: app.globalData.redirectionPath,
        })
    },
    onLoad: function () {

    },
    onReady: function () {
    },
    onReachBottom() { },
    /**
     * 用户点击右上角分享
     */

    onShareAppMessage: function () { },
})