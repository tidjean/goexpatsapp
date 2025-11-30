import * as userService from '../../services/userService'
import * as languageService from '../../services/languageService'
import * as wsConfig from '../../config/wsConfig';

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
        const that = this
        const api = wx.getStorageSync('api')
        app.onLoad()

        wx.setNavigationBarTitle({
            title: api.name + ' GoExpats',
        })

        const url = decodeURIComponent(options.url || '')
        console.log('iframe.onLoad - options:', options, 'decoded url:', url)
        that.setData({
            originUrl: url
        })
        console.log('iframe.onLoad - originUrl set to:', that.data.originUrl)

        if (url.indexOf('wechat-groups') !== -1) {
            userService.getUser(user => {
                console.log('iframe.onLoad - userService.getUser ->', user)
                if (!user || user.account != 'registered') {
                    that.setData({
                        login: true
                    })
                    console.log('iframe.onLoad - user not registered or missing, set login true')
                } else {
                    console.log('iframe.onLoad - user is registered, checking isMikeFriend')
                    userService.isMikeFriend(res => {
                        console.log('iframe.onLoad - userService.isMikeFriend ->', res)
                        if (res === true) {
                            languageService._t('GROUP_WEBVIEW_TITLE', res => {
                                this.setData({
                                    url,
                                    title: res || ''
                                })
                                console.log('iframe.onLoad - set url/title for friend:', this.data.url, this.data.title)
                            })
                        } else {
                            console.log('iframe.onLoad - not friend, setting mike page')
                            that.setData({
                                url: 'mike-' + api.api,
                                title: 'Mike'
                            })
                            console.log('iframe.onLoad - set url/title for non-friend:', that.data.url, that.data.title)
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

        try {
            // Use global app config for URL mappings instead of requiring wsConfig module
            const urls = wsConfig.urls;
            console.log('iframe.onLoad - app.globalData.urls:', urls)
            const key = this.data.originUrl
            console.log('iframe.onLoad - app.globalData.urls present:', !!urls, 'key:', key)
            if (urls && key && Object.prototype.hasOwnProperty.call(urls, key)) {
                const mapped = urls[key]
                console.log('iframe.onLoad - mapped value for key from globalData.urls:', mapped)
                if (mapped) {
                    this.setData({ url: mapped })
                    console.log('iframe.onLoad - set url from globalData mapping:', this.data.url)
                }
            }
        } catch (e) {
            console.error('iframe.onLoad - globalData mapping error:', e)
        }
        app.loading(false)
        console.log('iframe.onLoad - final data.url:', this.data.url)
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        const api = wx.getStorageSync('api')
        console.log('iframe.onShareAppMessage - data:', { originUrl: this.data.originUrl, url: this.data.url, title: this.data.title })
        return {
            title: this.data.title || '',
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    },
    onShareTimeline() {
        const api = wx.getStorageSync('api')
        console.log('iframe.onShareTimeline - data:', { originUrl: this.data.originUrl, url: this.data.url, title: this.data.title })
        return {
            title: this.data.title,
            path: '/pages/page/iframe?url=' + encodeURIComponent(this.data.originUrl) + "&title=" + this.data.title + '&api=' + api.api
        }
    }
})