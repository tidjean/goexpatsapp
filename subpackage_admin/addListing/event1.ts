// Converted from JS to TS
// TODO: Add proper TypeScript types

var eventService = require('../../services/eventService.js')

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
        var s = wx.getStorageSync('dataPost')
        s[e.currentTarget.dataset.name] = e.detail.value
        wx.setStorageSync('dataPost', s)
        
        // Mettre à jour également les données locales
        this.setData({
            s
        })
        
    },
    validEvent3() {
        // Synchroniser les données locales avec le storage avant de soumettre
        wx.setStorageSync('dataPost', this.data.s);
        
        this.setData({
            showButton: false
        })
        var tmplIds = [getApp<IAppOption>().globalData.subscription['accept'],
        getApp<IAppOption>().globalData.subscription['reject'],
        getApp<IAppOption>().globalData.subscription['message']
        ]

        wx.requestSubscribeMessage({
            tmplIds,
            complete() {
                var s = wx.getStorageSync('dataPost')
                
                const addPlace = wx.getStorageSync('addPlace')
                if (typeof s.id != 'undefined' && s.id > 0) {
                    eventService.edit(() => {
                        if (addPlace) {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/addListing?type=place&event_id=' + s.id
                            })
                        } else {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/marketing?type=event&id=' + s.id
                            })
                        }
                    })
                } else {
                    eventService.add((r) => {
                        if (addPlace) {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/addListing?type=place&event_id=' + r.obj.id
                            })
                        } else {
                            wx.reLaunch({
                                url: '/subpackage_admin/addListing/marketing?type=event&id=' + r.obj.id
                            })
                        }
                    })
                }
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
        var that = this

        getApp<IAppOption>().onLoad()

        var s = wx.getStorageSync('dataPost')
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