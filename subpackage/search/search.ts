// Converted from JS to TS
// TODO: Add proper TypeScript types

var listingService = require('../../services/listingService.js')

Page({

    /**
     * Page initial data
     */
    data: {
        query: '',
        // Initialize results with empty category arrays to avoid template errors
        results: {
            places: [],
            events: [],
            articles: [],
            classifieds: []
        },
        activeClass: '',
        ln: {
            search: "COMMON_SEARCH",
        }
    },
    searchF() {
        var that = this
        getApp<IAppOption>().loading()
        listingService.search(that.data.query, results => {
            // The API now returns results grouped by type by default: {places: [...], events: [...], classifieds: [...]}
            // If we get a flat array (backward compatibility), convert it to grouped format
            let normalized = results || {}
            
            if (Array.isArray(results)) {
                // Flat array: group by type using the listing_type field
                normalized = {
                    places: results.filter((r: any) => r.listing_type === 'places' || r.catid === 95),
                    events: results.filter((r: any) => r.listing_type === 'events' || r.catid === 228),
                    articles: results.filter((r: any) => r.listing_type === 'articles'),
                    classifieds: results.filter((r: any) => r.listing_type === 'classifieds' || r.catid === 227)
                }
            } else if (results && typeof results === 'object') {
                // Already grouped - ensure all keys exist
                normalized = {
                    places: results.places || [],
                    events: results.events || [],
                    articles: results.articles || [],
                    classifieds: results.classifieds || []
                }
            }

            that.setData({
                results: normalized
            })
            getApp<IAppOption>().loading(false)
        })
    },
    searchE(event) {
        this.setData({
            query: event.detail.value
        })
        this.searchF()
    },
    onChangeAccordion(e) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        getApp<IAppOption>().onLoad()

        this.setData({
            query: options.q
        })
        this.searchF()
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    shareFn() {
        var api = wx.getStorageSync('api')
        var that = this
        var path = '/subpackage/search/search?q=' + that.data.query + '&api=' + api.api
        var title = "Search : " + that.data.query
        var imageUrl = ''

        if (typeof that.data.shareCard == 'object') {
            path = that.data.shareCard.path
            if (that.data.shareCard.title != '') {
                title = that.data.shareCard.title
            }
            imageUrl = that.data.shareCard.image
        }
        //reset the sharing card
        that.setData({
            shareCard: null
        })

        return {
            title,
            path,
            imageUrl
        }
    },
    onShareAppMessage() {
        return this.shareFn()
    },
    onShareTimeline() {
        return this.shareFn()
    }
})