// componants/place.js
var user = require('../services/user.js');

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        number: Number,
        vote: Object,
        noaction: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        number: 0,
        vote: {},
        noaction: false
    },

    /**
     * Component methods
     */
    methods: {
        goto: function(event) {
            if (!this.data.noaction) {
                wx.navigateTo({
                    url: '../places/place?id=' + event.currentTarget.dataset.id
                })
            }
        },
        vote: function(event) {
            var data = {
                listing_id: event.currentTarget.dataset.id,
                master_id: this.data.vote.id
            }
            user.getUser(function(userData) {

                if (userData.account == 'noregistered' || userData.account == 'noPermission') {
                    wx.showModal({
                        title: 'Need to be register',
                        content: 'Please create or link your account first to be abble to vote',
                        showCancel: true,
                        cancelText: 'No',
                        confirmText: 'Ok',
                        success: function(res) {
                            if (res.confirm) {
                                wx.navigateTo({
                                    url: '/pages/account/account',
                                })
                            }
                        },
                    })
                } else {
                    wx.showLoading({
                        title: 'Loading ....',
                        mask: true
                    });
                    wx.showNavigationBarLoading();
                    wx.request({
                        url: app.globalData.urlApi + 'api.php?object=place&action=vote&code=' + userData.wechatId,
                        data: data,
                        method: 'POST',
                        success: function(res) {
                            wx.showModal({
                                title: 'Thank you',
                                content: 'Thank you for your vote',
                                confirmText: 'you\'re welcome',
                                showCancel: false,
                                complete: function(res) {
                                    wx.navigateTo({
                                        url: '../places/place?id=' + event.currentTarget.dataset.id
                                    })
                                },
                            })
                        },
                        fail: function(res) {},
                        complete: function(res) {
                            wx.hideLoading();
                            wx.hideNavigationBarLoading();
                        },
                    })
                }
            });
        }
    }
})