// componants/place.js
var user = require('../services/user.js');
var app = getApp();

Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        number: Number,
        vote: Object,
        noaction: Boolean,
        index: {
			type: Boolean,
			value: false
		},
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
        showFullImage() {
            wx.previewImage({
                urls: [this.data.art.img] // 需要预览的图片http链接列表 
            })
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
                    app.callApi({
                        url: 'object=place&action=vote&code=' + userData.wechatId,
                        data: data,
                        method: 'POST',
                        success: function(res) {
                            console.log(res)
                            if (res.data.success) {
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
                            } else {
                                wx.showModal({
                                    title: 'Error',
                                    content: res.data.message,
                                    showCancel: false,
                                    confirmText: 'Ok'
                                })
                            }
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