// Converted from JS to TS
// TODO: Add proper TypeScript types
const listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        ln: {
            contact: "ADDLISTING_CONTACT",
            phone: "ADDLISTING_PHONE",
            email: "ADDLISTING_EMAIL",
            wechat: "ADDLISTING_WECHAT",
            web: "ADDLISTING_WEB",
        },
        showButton: true
    },

    inputChange(e) {
        let s = wx.getStorageSync('dataPost')
        // Ensure s is an object so setting properties won't fail
        if (!s || typeof s !== 'object') {
            s = {}
        }

        s[e.currentTarget.dataset.name] = e.detail && e.detail.value !== undefined ? e.detail.value : ''
        wx.setStorageSync('dataPost', s)

        // Mettre à jour également les données locales
        this.setData({
            s
        })
    },
    validEvent3(e) {
        // Récupérer et initialiser s
        let s = wx.getStorageSync('dataPost')
        if (!s || typeof s !== 'object') s = {}

        // Si la soumission comporte des valeurs (capturer champs non-blurés), les fusionner
        if (e && e.detail && e.detail.value) {
            s = Object.assign({}, s, e.detail.value)
        }

        // Synchroniser les données locales avec le storage avant de soumettre
        wx.setStorageSync('dataPost', s);
        this.setData({
            s,
            showButton: false
        })
        let tmplIds = [getApp<IAppOption>().globalData.subscription['accept'],
        getApp<IAppOption>().globalData.subscription['reject'],
        getApp<IAppOption>().globalData.subscription['message']
        ]

        wx.requestSubscribeMessage({
            tmplIds,
            complete() {
                let s = wx.getStorageSync('dataPost')
                const addPlace = wx.getStorageSync('addPlace')

                // Use unified listingService.save() and navigate using returned id
                s.type = 'event'
                listingService.save(s, (r: any) => {
                    const id = r.id
                    this.setData({ showButton: true })
                    if (addPlace) {
                        wx.reLaunch({
                            url: '/subpackage_admin/addListing/addListing?type=place&event_id=' + id
                        })
                    } else {
                        wx.reLaunch({
                            url: '/subpackage_admin/addListing/marketing?type=event&id=' + id
                        })
                    }
                })
            }
        })
    },
    back() {
        wx.navigateBack({
            delta: 1,
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad() {
        const that = this

        getApp<IAppOption>().onLoad()

        let s = wx.getStorageSync('dataPost')
        if (!s || typeof s !== 'object') s = {}
        this.setData({
            s
        })
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() { },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() { 
        const dataPost = wx.getStorageSync('dataPost');
        const medias = wx.getStorageSync('medias');
        
        
        // Mettre à jour les données locales si nécessaire
        if (dataPost) {
            this.setData({
                s: dataPost
            });
        }
    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() { },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() { },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() { },

    /**
     * Called when page reach bottom
     */
    onReachBottom() { },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() { }
})