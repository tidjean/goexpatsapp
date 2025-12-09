import * as mediaService from '../../services/mediaService'

const app = getApp<IAppOption>()

Page({

    /**
     * Page initial data
     */

    data: {
        medias: [] as MediaDef[],
        lid: 0,
        rid: 0,
        type: 'listing', // 'listing' ou 'review'
    },
    
    getmedias() {
        const that = this

        // app.loading()

        // app.callApi({
        //     url: 'content/getGallery?id=' + that.data.lid + '&rid=' + that.data.rid,
        //     success(res: resGoexpatsApi) {
        //         that.setData({
        //             medias: res.data.obj
        //         })
        //     },
        //     complete() {
        //         app.loading(false)
        //     },
        // })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        if (typeof options.rid == 'undefined') {
            options.rid = '0'
        } else if (options.rid > 0) {
            this.setData({
                type: 'review'
            })
        }
        
        if (typeof options.id == 'undefined') {
            options.id = '0'
        }
        this.setData({
            lid: Number(options.id),
            rid: Number(options.rid)
        })
        this.getmedias()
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
    onShareAppMessage() {

    },

    // Nouveaux handlers pour le composant photoField
    handleMediaChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            // Mettre à jour la liste des médias
            this.setData({
                medias: data.value
            });
        }
    },

    handlePhotoUploaded(e: any) {
        console.log('Photos uploadées depuis le composant:', e.detail);
        // Rafraîchir les médias depuis le serveur
        this.getmedias();
    },

    handlePhotoDeleted(e: any) {
        console.log('Photo supprimée depuis le composant:', e.detail);
        // Rafraîchir les médias depuis le serveur
        this.getmedias();
    },

    back() {
        try {
            wx.navigateBack({
                delta: 1,
                fail: () => {
                    try {
                        wx.reLaunch({ url: '/pages/index/index' });
                    } catch (e) {
                        // noop
                    }
                }
            });
        } catch (e) {
            try {
                wx.reLaunch({ url: '/pages/index/index' });
            } catch (err) {
                // noop
            }
        }
    }
})