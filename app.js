//app.js
App({
    onLaunch: function () {

        if (wx.canIUse('getUpdateManager')) {
            const updateManager = wx.getUpdateManager()
            updateManager.onCheckForUpdate(function (res) {
                if (res.hasUpdate) {
                    updateManager.onUpdateReady(function () {
                        wx.showModal({
                            title: 'New version',
                            content: 'Update the app to get the last functionalities',
                            showCancel: false,
                            confirmText: "MODAL_OK",
                            success: function (res) {
                                if (res.confirm) {
                                    updateManager.applyUpdate()
                                }
                            }
                        })
                    })
                    updateManager.onUpdateFailed(function () { })
                }
            })
        }

        var jConf = require('/appConfigLocal.js')
        this.globalData = {
            ...this.globalData,
            ...jConf.conf
        }

        var option = wx.getLaunchOptionsSync()
        console.log(option)
        this.globalData.redirectionPath = option.path
        if (Object.keys(option.query).length > 0) {
            path += "&"
            var options = Object.entries(option.query)
            for (var i = 0; i < options.length; i++) {
                this.globalData.redirectionPath += options[i][0] + '=' + options[i][1]
                if (i < options.length - 1) {
                    this.globalData.redirectionPath += '&'
                }
            }
            this.globalData.redirectionPath += '&api=' + this.globalData.subDomain
        } else {
            this.globalData.redirectionPath += '?api=' + this.globalData.subDomain
        }

        var d = wx.getStorageSync('fellowPopup') || 0
        wx.clearStorageSync()
        wx.setStorageSync('fellowPopup', d)

        wx.getSystemInfo({
            success: e => {
                this.globalData.StatusBar = e.statusBarHeight
                let capsule = wx.getMenuButtonBoundingClientRect()
                if (capsule) {
                    this.globalData.Custom = capsule
                    this.globalData.CustomBar = capsule.bottom + capsule.top - e.statusBarHeight
                } else {
                    this.globalData.CustomBar = e.statusBarHeight + 50
                }
            }
        })
    },
    globalData: {
        session: "",
        askUser: false,
        askLn: false,
        askedLn: false,
        getNotification: false,
    }
})