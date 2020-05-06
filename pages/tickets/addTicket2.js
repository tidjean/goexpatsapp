var app = getApp();

Page({

    /**
     * Page initial data
     */
    data: {

    },

    //actionner of the search
    searchListing: function(event) {
        var that = this;
        that.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    //select a place for an event
    selectListing: function(e) {
        var that = this;
        var ticket = wx.getStorageSync('ticket')
        ticket.related_entry = e.currentTarget.dataset.id
        wx.setStorageSync('ticket', ticket)
        app.loading()
        if (ticket.type == 'addpoint') {
            ticket.quantity = -1
        }
        app.callApi({
            url: 'object=ticket&action=add',
            data: {
                ticket
            },
            method: 'POST',
            success(res) {
                const uploadTask1 = wx.uploadFile({
                    url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=ticket&action=addPicture&mid=' + res.data.obj.id,
                    filePath: ticket.image[0],
                    name: 'file',
                    success: function (res) {
                        app.loading(false)
                        var data = JSON.parse(res.data)
                        if (data.success == false) {
                            wx.showModal({
                                title: 'Error',
                                content: data.message,
                                confirmText: 'Ok',
                                showCancel: false,
                            })
                        } else {
                            that.setData({
                                notification:true,
                                redirection:'/pages/tickets/tikets'
                            })
                        }
                    }, 
                })
            }
        })
    },

    //search function for the review
    searchF: function() {
        var that = this;

        wx.showLoading({
            title: 'Loading ....',
            mask: true
        });
        wx.showNavigationBarLoading();

        app.callApi({
            url: 'object=content&action=search&q=' + that.data.query,

            success: function(res) {
                that.setData({
                    items: res.data.obj
                })
            },
            complete: function(res) {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
            },
        })
    },

    //arcodeon function to collapse/uncollapse
    arc: function(event) {
        var that = this;
        if (that.data.activeClass == event.currentTarget.dataset.arc) {
            that.setData({
                activeClass: '',
            })
        } else {
            that.setData({
                activeClass: event.currentTarget.dataset.arc,
            })
        }
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad: function(options) {

    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady: function() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow: function() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide: function() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload: function() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh: function() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom: function() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage: function() {

    }
})