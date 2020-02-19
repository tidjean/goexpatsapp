//app.js
App({
    onLaunch: function() {
        //调用API从本地缓存中获取数据
        var logs = wx.getStorageSync('logs') || []
        logs.unshift(Date.now())
        wx.setStorageSync('logs', logs)
    },
    getUserInfo: function(cb) {
        var that = this
        if (this.globalData.userInfo) {
            typeof cb == "function" && cb(this.globalData.userInfo)
        } else {
            //调用登录接口
            wx.getUserInfo({
                withCredentials: false,
                success: function(res) {
                    that.globalData.userInfo = res.userInfo
                    typeof cb == "function" && cb(that.globalData.userInfo)
                }
            })
        }
    },

    //call api
    callApi(data) {
        var app = getApp()
        var user = require('/services/user.js')
        // if (data.url.includes('object=user')) {
        //     data.url = app.globalData.urlApi + 'index.php?option=com_goexpatsapi&' + data.url
        //     wx.request(data)
        // } else {
        user.getUser(function(userData) {
            data.url = app.globalData.urlApi + 'index.php?option=com_goexpatsapi&' + data.url + '&code=' + userData.wechatId + '&session=' + app.globalData.session
            wx.request(data)
        })
        // }
    },

    loading(l = true) {
        if (l) {
            wx.showLoading({
                title: 'Loading',
                mask: true,
            });
            wx.showNavigationBarLoading()
        } else {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
        }
    },
    
    globalData: {
        session:'',
        askUser:false,
        urlApi: "https://dev.goexpats.com/",
        imagePath: 'images/',
        subDomain: 'dev',
        title: "Dev",
        getNotification:false
    }
});