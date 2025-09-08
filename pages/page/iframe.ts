import * as userService from '../../services/userService'
import * as languageService from '../../services/languageService'

const app = getApp<IAppOption>()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        url: '',
        originUrl: '',
        title: ''
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        var that = this
        var api = wx.getStorageSync('api')
        app.onLoad()

        wx.setNavigationBarTitle({
            title: api.name + ' GoExpats',
        })

        var url = decodeURIComponent(options.url || '')
        console.log(url)
        that.setData({
            originUrl: url
        })

        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                console.log('User in iframe', user)
                if (user.account != 'registered') {
                    that.setData({
                        login: true
                    })
                } else {
                    userService.isMikeFriend(res => {
                        if (res === true) {
                            languageService._t('GROUP_WEBVIEW_TITLE', res => {
                                this.setData({
                                    url,
                                    title: res || ''
                                })
                            })
                        } else {
                            that.setData({
                                url: app.globalData.urlApi + '/mike-' + api.api,
                                title: 'Mike'
                            })
                        }
                    })
                }
            })
        } else {
            this.setData({
                url,
                title: options.title
            })
            wx.setNavigationBarTitle({
                title: options.title || ''
            })
        }
        app.loading(false)
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        var api = wx.getStorageSync('api')
        return {
            title: this.data.title || '',
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    },
    onShareTimeline() {
        var api = wx.getStorageSync('api')
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    }
})