// pages/addListing/addListing.js
var user = require('../../services/user.js');
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {},
        dataPost: {},
        action: 'main',
        items: null,
        checkboxValues: []
    },
    formSubmit: function(e) {
        var that = this;

        // if (e.detail.value.title == '' && e.detail.value.comment == '') {
        //     wx.showModal({
        //         title: 'Error',
        //         content: 'Please fill the "title" field and the "content" field.',
        //         showCancel: false,
        //     });
        // } else if (e.detail.value.title == '') {
        //     wx.showModal({
        //         title: 'Error',
        //         content: 'Please fill the "title" field',
        //         showCancel: false,
        //     });
        // } else if (e.detail.value.comment == '') {
        //     wx.showModal({
        //         title: 'Error',
        //         content: 'Please fill the "content" field',
        //         showCancel: false,
        //     });
        // } else {

        //prepare the data to send
        var dataPost = e.detail.value;

        //ask type of content
        wx.showActionSheet({
            itemList: ['Place', 'Event', 'Review', 'Classified'],
            success: function(res) {

                //define the type of content
                switch (res.tapIndex) {
                    case 0:
                        dataPost['type'] = 'place';
                        wx.showNavigationBarLoading();
                        wx.showLoading({
                            title: 'Loading',
                            mask: true
                        });
                        wx.request({
                            url: app.globalData.urlApi + 'api.php?object=place&action=getMainTagsAPI',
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
                        break;
                    case 1:
                        dataPost['type'] = 'event';

                        var date = new Date()
                        var years = []
                        var months = []
                        var days = [];

                        for (let i = date.getFullYear(); i <= date.getFullYear() + 10; i++) {
                            years.push(i)
                        }

                        for (let i = 1; i <= 12; i++) {
                            months.push(i)
                        }

                        for (let i = 1; i <= 31; i++) {
                            days.push(i)
                        }

                        that.setData({
                            items: {
                                years: years,
                                year: date.getFullYear(),
                                months: months,
                                month: date.getMonth() + 1,
                                days: days,
                                day: date.getDate(),
                                value: [0, date.getMonth(), date.getDate() - 1],
                            }
                        })

                        break;
                    case 2: //review
                        dataPost['type'] = 'review';

                        break;
                    case 3:
                        dataPost['type'] = 'classified';
                        wx.showNavigationBarLoading();
                        wx.showLoading({
                            title: 'Loading',
                            mask: true
                        });
                        wx.request({
                            url: app.globalData.urlApi + 'api.php?object=classified&action=getMainTagsAPI',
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
                        break;
                }
                that.setData({
                    action: dataPost['type'],
                    dataPost: dataPost
                });
            }
        });
        // }
    },

    //valide the place form
    validPlace: function(e) {
        var tmp = this.data.dataPost;
        tmp.categoryType = this.data.checkboxValues;
        this.sendData();
    },

    //valide the event form
    validEvent: function() {
        var tmp = this.data.dataPost;
        tmp.date = this.data.items.value;
        this.setData({
            dataPost: tmp
        })
        this.sendData();
    },

    //valide the review form
    validReview: function(e) {
        // var tmp = this.data.dataPost;
        // tmp = tmp.concat(e.detail.value);
        // this.setData({
        //     dataPost: tmp
        // })
        this.sendData();
    },

    //valide the classified form
    validClassified: function(e) {
        this.sendData();
    },

    //checkbox of the place type
    checkboxChange: function(e) {
        this.setData({
            checkboxValues: e.detail.value
        })
    },

    //change the value of the date for an event
    bindChangeDate: function(e) {
        var val = e.detail.value;
        console.log('val:', val)
        this.setData({
            items: {
                years: this.data.items.years,
                year: this.data.items.years[val[0]],
                months: this.data.items.months,
                month: this.data.items.months[val[1]],
                days: this.data.items.days,
                day: this.data.items.days[val[2]],
                value: val,
            }
        });
    },

    //send the data to the server
    sendData: function() {

        console.log('data', this.data.dataPost);

        //TMP
        wx.showModal({
            title: 'SUCCESS',
            content: 'You will be redirected to the content you just added',
            confirmText: 'Ok',
            success: function(res) {
                wx.navigateTo({
                    url: '/pages/index/index',
                })
            },
        });

        //loading
        // wx.showShareMenu();
        // wx.showLoading({
        //     title: 'Loading',
        //     mask: true
        // });

        var that = this;
        var userData = user.getUser();

        //send the request
        var url = app.globalData.urlApi + 'api.php?object=content&action=add&code=' + userData.wechatId;

        // wx.request({
        //     url: url,
        //     data: dataPost,
        //     method: 'POST',
        //     success: function(res) {

        //         //upload the images if there is some
        //         if (that.data.images.length) {
        //             dataPost.reviewId = res.data.obj.id;

        //             var uploadTask = [];
        //             for (var i = 0; i < that.data.images.length; i++) {

        //                 //send to the server
        //                 uploadTask[i] = wx.uploadFile({
        //                     url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + dataPost.listing_id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid,
        //                     filePath: that.data.images[i],
        //                     name: 'file',
        //                 })
        //             }

        //             for (var i = 0; i < that.data.images.length; i++) {
        //                 var totalfinished = 0;
        //                 uploadTask[i].onProgressUpdate(function(res) {
        //                     if (res.progress == 100) {
        //                         totalfinished++;
        //                     }
        //                     if (totalfinished == uploadTask.length) {
        //                         var pages = getCurrentPages();
        //                         var page = pages[pages.length - 2];
        //                         var red = "/" + page.route + "?id=" + page.options.id;

        //                         wx.navigateTo({
        //                             url: red,
        //                         });
        //                     }
        //                 });
        //             }
        //         }
        //     },
        //     fail: function(res) {},
        //     complete: function(res) {},
        // })
    },

    //add picture to the librairie
    addPicture: function() {
        var that = this;
        wx.chooseImage({
            count: 5,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                that.setData({
                    images: that.data.images.concat(res.tempFilePaths)
                })
            }
        })
    },

    //display or delete the picture
    imageClick: function(e) {
        var that = this;
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function(res) {
                if (res.confirm) {
                    wx.previewImage({
                        current: that.data.images[e.currentTarget.dataset.i],
                        urls: that.data.images,
                    })
                } else {
                    var tmp = that.data.images;
                    tmp.splice(e.currentTarget.dataset.i, 1);
                    that.setData({
                        images: tmp
                    })
                }
            },
            fail: function(res) {},
            complete: function(res) {},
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

        wx.request({
            url: app.globalData.urlApi + 'api.php?object=content&action=search&q=' + that.data.query,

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

    //actionner of the search
    searchListing: function(event) {
        this.setData({
            query: event.detail.value
        });
        this.searchF();
    },

    selectComment: function(e) {
        var tmp = this.data.dataPost;
        tmp.listing_id = e.currentTarget.dataset.id;
        tmp.review = 0;
        tmp.type = 'review';

        this.setData({
            dataPost: tmp
        });
        this.sendData();
    },
    selectReview: function(e) {
        var tmp = this.data.dataPost;
        tmp.listing_id = e.currentTarget.dataset.id;
        tmp.review = 0;
        tmp.type = 'review';

        this.setData({
            dataPost: tmp,
            action: "ranking"
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        // wx.showNavigationBarLoading();
        // wx.showLoading({
        //     title: 'Loading',
        //     mask: true
        // });
        // var userData = user.getUser('/pages/addListing/addListing');

        // if (userData) {
        //     console.log(userData);
        //     that.setData({
        //         user: userData
        //     });
        //     if (userData.nickName == 'nouser') {
        //         wx.showModal({
        //             title: 'Not logged',
        //             content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
        //             confirmText: "Ok",
        //             cancelText: "No",
        //             success: function(res) {
        //                 if (res.confirm) {
        //                     wx.redirectTo({
        //                         url: '../account/account'
        //                     })
        //                 }
        //             }
        //         })
        //     } else if (userData.account == 'noregistered') {
        //         wx.showModal({
        //             title: 'Account does not exist',
        //             content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
        //             confirmText: "Ok",
        //             cancelText: "No",
        //             success: function(res) {
        //                 if (res.confirm) {
        //                     wx.navigateTo({
        //                         url: '../account/account'
        //                     })
        //                 }
        //             }
        //         })
        //     } else if (userData.account == 'registered') {
        //         that.setData({
        //             user: userData,
        //         });
        //     }
        //     wx.hideLoading();
        //     wx.hideNavigationBarLoading();
        // }
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function() {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function() {},

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {
        user.login();
    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function() {

    }
})