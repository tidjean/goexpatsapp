//app.js
App({
    onLaunch: function () {
        wx.loadFontFace({
            family: 'Varela Round',
            source: 'url("https://tianjin.goexpats.com/components/com_goexpatsapi/ticketfont.ttf")'
        })

        wx.getSystemInfo({
            success: e => {
                this.globalData.StatusBar = e.statusBarHeight;
                let capsule = wx.getMenuButtonBoundingClientRect();
                console.log(capsule)
                if (capsule) {
                    this.globalData.Custom = capsule;
                    this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight;
                } else {
                    this.globalData.CustomBar = e.statusBarHeight + 50;
                }
            }
        })
    },
    ln(key) {
        var ln = require('../ln.json');
        return ln.en[key]
    },
    getUserInfo: function (cb) {
        var that = this
        if (this.globalData.userInfo) {
            typeof cb == "function" && cb(this.globalData.userInfo)
        } else {
            //调用登录接口
            wx.getUserInfo({
                withCredentials: false,
                success: function (res) {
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

        user.getUser(function (userData) {
            data.url = app.globalData.urlApi + 'index.php?option=com_goexpatsapi&' + data.url + '&code=' + userData.wechatId + '&session=' + app.globalData.session
            wx.request(data)
        })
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
    //redirect after post
    redirect: function (red = '') {
        if (red == '') {
            wx.redirectTo({
                url: '/pages/index/index',
            });
        } else {
            wx.reLaunch({
                url: red,
            });
        }
        wx.removeStorageSync('dataPost')
        wx.removeStorageSync('images')
    },

    refresh() {
        var pages = getCurrentPages()
        var page = pages[pages.length - 1]
        var url = "/" + page.route + "?"

        for (let key in page.options) {
            if (page.options.hasOwnProperty(key)) {
                url = url + key + "=" + page.options[key] + "&"
            }
        }
        console.log(url)
        wx.redirectTo({
            url
        })
    },

    checkImageExtension(file) {
        file = file.split('.')
        var extension = file[file.length - 1]
        var list = ['png', 'jpeg', 'jpg', 'gif', 'svg']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },

    globalData: {
        session: '',
        askUser: false,
        urlApi: "https://dev.goexpats.com/",
        imagePath: 'images/',
        subDomain: 'dev',
        title: "Tianjin",
        getNotification: false,
        support: 8004,
        subscription: {
            accept: "fyzLcNHbdGKHFh-PA6p6RtXk4doDWGb3N4rSTswUx4U",
            reject: "mCahO1TH3s3GbCxJNH9hw3tEI6-AtgHpgVHcnqMB8MM",
        }
    }
});