// pages/addListing/addListing.js
var user = require('../../services/user.js');
import {
    $wuxCalendar
} from '../../dist/index';
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        user: {},
        images: [],
        dataPost: {},
        action: 'main',
        items: null,
        checkboxValues: [],
    },
    formSubmit: function(e) {
        var that = this;

        if (e.detail.value.title == '' && e.detail.value.comment == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a title and a body',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (e.detail.value.comment == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please input a body.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Error',
                content: 'Please enter your speudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //Save the title and the body
            var tmp = that.data.dataPost;
            tmp.title = e.detail.value.title;
            tmp.comment = e.detail.value.comment;
            tmp.alias = e.detail.value.alias;
            that.setData({
                dataPost: tmp
            });

            //ask type of content
            if (typeof that.data.dataPost.type == 'undefined') {
                var dataPost = that.data.dataPost;
                wx.showActionSheet({
                    itemList: ['Place', 'Event', 'Review/Comment', 'Classified'],
                    success: function(res) {
                        switch (res.tapIndex) {
                            case 0:
                                dataPost['type'] = 'place';
                                break;
                            case 1:
                                dataPost['type'] = 'event';
                                break;
                            case 2:
                                dataPost['type'] = 'review';
                                break;
                            case 3:
                                dataPost['type'] = 'classified';
                                break;
                        }
                        that.setData({
                            dataPost: dataPost,
                        });
                        that.afterFirstStep(dataPost.type);
                    }
                });
            } else {
                that.afterFirstStep(that.data.dataPost.type);
            }
        }
    },

    afterFirstStep: function(val) {
        var that = this;
        var action = 'main';

        switch (val) {
            case 'place':
                action = 'place1';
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
            case 'event':
                action = 'event1';
                var items = {
                    options: {
                        monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                        monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                        dayNames: [],
                        dayNamesShort: [],
                    },
                    valueTime: '',
                    times: [
                        ['1am', '2am', '3am', '4am', '5am', '6am', '7am', '8am', '9am', '10am', '11am', '12am', '1pm', '2pm', '3pm', '4pm', '5pm', '6pm', '7pm', '8pm', '9pm', '10pm', '11pm', '12pm'],
                        ['00', '15', '30', '45'],
                    ],
                    toolbar: {
                        title: "Time",
                        cancelText: "Cancel",
                        confirmText: "Valid"
                    },
                    skip: true
                };

                that.setData({
                    items: items
                })

                setTimeout(() => {
                    that.openCalendar();
                }, 500)

                break;
            case 'review': //review
                action = 'review';
                break;
            case 'classified':
                action = 'classified1';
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
            action: action,
            skip: true
        });
    },

    //valide the place form
    validPlace1: function(e) {
        var tmp = this.data.dataPost;
        tmp.categoryType = this.data.checkboxValues;

        var userData = user.getUser();
        var lat = 0;
        var long = 0;
        if (typeof userData.location == 'undefined') {
            lat = 39.09556953617752;
            long = 117.1843139049;
        } else {
            lat = userData.location.latitude;
            long = userData.location.longitude;
        }

        var items = {
            checkboxValues: [{
                    value: 'online-service-delivery',
                    checked: false,
                    text: 'Online services door-2-door, delivery'
                },
                {
                    value: 'physical-store',
                    checked: false,
                    text: 'Physical Emplacement'
                }
            ],
            map: {
                lat: lat,
                long: long,
                scale: 11,
            },
            en_add: '',
            cn_add: ''
        }
        this.setData({
            dataPost: tmp,
            action: 'place2',
            items: items,
            checkboxValues: [],
            skip: true,
        });
    },

    //valide the place form
    validPlace2: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.addressStatus = this.data.checkboxValues;
        tmp.en_add = e.detail.value.en_add;
        tmp.cn_add = e.detail.value.cn_add;

        //get longitude and latitude
        var ctx = wx.createMapContext('map');
        if (that.data.showMap) {
            ctx.getCenterLocation({
                success: function(loc) {
                    tmp.location = {
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                    }
                    that.setData({
                        dataPost: tmp,
                        action: 'place3',
                        skip: true
                    });
                },
            });
        } else {
            that.setData({
                dataPost: tmp,
                action: 'place3',
                skip: true
            });
        }
    },

    //valide the place form
    validPlace3: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.addressStatus = this.data.checkboxValues;
        tmp.en_name = e.detail.value.en_name;
        tmp.py_name = e.detail.value.py_name;
        tmp.cn_name = e.detail.value.cn_name;
        tmp.phone = e.detail.value.phone;
        tmp.email = e.detail.value.email;
        tmp.wechat = e.detail.value.wechat;
        tmp.website = e.detail.value.website;
        this.setData({
            dataPost: tmp
        });
        this.sendData();
    },

    //valide the event form
    validEvent1: function() {
        this.setData({
            action: "event2"
        })

    },
    openCalendar: function() {
        var that = this;
        console.log('open', that.data)
        $wuxCalendar().open({
            value: that.data.items.valueCal,
            onChange: (values, displayValues) => {
                console.log('onChange', values, displayValues)
                var dataPost = this.data.dataPost;

                dataPost.date = displayValues[0];
                this.setData({
                    dataPost: dataPost,
                    skip: false
                })
            },
        })
    },
    validTime: function(e) {

        console.log(e)
        var items = this.data.items;
        var dataPost = this.data.dataPost;
        items.valueTime = e.detail.value;
        dataPost.time = e.detail.label.replace(',', '');
        this.setData({
            items: items,
            dataPost: dataPost
        })
    },
    validEvent2: function() {
        this.setData({
            action: "event3"
        });
    },

    //skip the details of event 
    validEvent3: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.name = e.detail.value.name;
        tmp.price = e.detail.value.price;
        tmp.phone = e.detail.value.phone;
        tmp.email = e.detail.value.email;
        tmp.wechat = e.detail.value.wechat;
        tmp.website = e.detail.value.website;
        this.setData({
            dataPost: tmp
        });
        this.sendData();
    },

    //valide the review form
    validReview: function(e) {
        var that = this;
        var tmp = that.data.dataPost;
        tmp.rating = {};
        tmp.rating.environment = that.data.items.environment;
        tmp.rating.quality = that.data.items.quality;
        tmp.rating.service = that.data.items.service;
        tmp.rating.price = that.data.items.price;
        tmp.rating.expatready = that.data.items.expatready;
        this.setData({
            dataPost: tmp
        });
        this.sendData();
    },

    //valide the classified form
    validClassified1: function() {
        this.setData({
            skip: true,
            action: 'classified2'
        });
    },


    //valide the classified form
    validClassified2: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.name = e.detail.value.name;
        tmp.phone = e.detail.value.phone;
        tmp.email = e.detail.value.email;
        tmp.wechat = e.detail.value.wechat;
        tmp.website = e.detail.value.website;
        this.setData({
            dataPost: tmp
        });

        this.sendData();
    },

    //checkbox of the place type
    checkboxChange: function(e) {
        this.setData({
            checkboxValues: e.detail.value,
        });
        if (this.data.checkboxValues.length > 0) {
            this.setData({
                skip: false
            })
        } else {
            this.setData({
                skip: true
            });
        }
    },

    //checkbox of the place address status
    checkboxChangeAddressStatus: function(e) {
        var showMap = e.detail.value.includes('physical-store');
        this.setData({
            checkboxValues: e.detail.value,
            showMap: showMap,
            skip: false
        })
    },

    //change the value of the date for an event
    bindChangeDate: function(e) {
        var val = e.detail.value;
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
        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading',
            mask: true
        });

        var that = this;
        var userData = user.getUser();

        //send the request
        var url = app.globalData.urlApi + 'api.php?object=content&action=add&code=' + userData.wechatId;

        wx.request({
            url: url,
            data: this.data.dataPost,
            method: 'POST',
            success: function(res) {

                var returnData = res.data.obj;

                if (res.data.success) {
                    userData = user.getUser();
                    if (userData.account == 'registered') {
                    wx.showModal({
                        title: 'SUCCESS',
                        content: 'You will be redirected to the content you just added, you can still edit it',
                        confirmText: 'Ok',
                        success: function(res) {

                        },
                    });
                    } 
                    //define retrunr URL
                    var urlR = '';
                    switch (returnData.return.type) {
                        case 'directory':
                            urlR = '/pages/places/place?id=' + returnData.return.id;
                            break;
                        case 'events':
                            urlR = '/pages/events/event?id=' + returnData.return.id;
                            break;
                        case 'classifieds':
                            urlR = '/pages/classifieds/classified?id=' + returnData.return.id;
                            break;
                        default:
                            urlR = '/pages/index/index';
                            break;
                    }

                    //upload the images if there is some
                    if (that.data.images.length) {
                        var type = '';
                        if (that.data.dataPost.type == 'review') {
                            type = 'review';
                        } else {
                            type = 'listing';
                        }

                        var uploadTask = [];
                        for (var i = 0; i < that.data.images.length; i++) {

                            //send to the server
                            if (type == 'listing') {
                                uploadTask[i] = wx.uploadFile({
                                    url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type,
                                    filePath: that.data.images[i],
                                    name: 'file',
                                })
                            } else {
                                uploadTask[i] = wx.uploadFile({
                                    url: app.globalData.urlApi + 'api.php?object=media&action=add&listing_id=' + res.data.obj.id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=' + type,
                                    filePath: that.data.images[i],
                                    name: 'file',
                                })
                            }
                        }

                        for (var i = 0; i < that.data.images.length; i++) {
                            var totalfinished = 0;
                            uploadTask[i].onProgressUpdate(function(res) {
                                if (res.progress == 100) {
                                    totalfinished++;
                                }
                                if (totalfinished == uploadTask.length) {
                                    that.redirect(urlR);
                                }
                            });
                        }
                    } else {
                        that.redirect(urlR);
                    }
                } else {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();

                    wx.showModal({
                        title: 'Error',
                        content: res.data.message,
                        confirmText: 'Ok',
                        complete: function() {
                            wx.hideLoading();
                            wx: wx.hideNavigationBarLoading();
                        }
                    });
                }
            },
            fail: function(res) {},
            complete: function(res) {},
        })
    },

    //redirect after the content was added
    redirect: function(red) {
        console.log(red)
        var userData = user.getUser();
        if (userData.account == 'registered') {
            wx.redirectTo({
                url: red,
            });
        } else {
            wx.hideLoading();
            wx.hideNavigationBarLoading();
            wx.showModal({
                title: 'No account',
                content: 'You post without logging first, your comment will need to  be approuved by our team before being published',
                confirmText: 'Ok',
                showCancel: false,
                success: function(res) {
                    wx.redirectTo({
                        url: '/pages/index/index',
                    });
                },
                fail: function(res) {},
                complete: function(res) {},
            })
        }
    },

    //add picture to the librairie
    addPicture: function() {
        var that = this;
        wx.chooseImage({
            count: 9 - that.data.images.length,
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

    //select a place for an event
    selectPlaceForEvent: function(e) {
        var tmp = this.data.dataPost;
        tmp.place_id = e.currentTarget.dataset.id;

        this.setData({
            dataPost: tmp,
            action: "event3"
        })
    },

    //select a listing for the comment
    selectComment: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.listing_id = e.currentTarget.dataset.id;
        tmp.review = 0;
        tmp.type = 'review';

        //test if already reviewed
        var userData = user.getUser();
        if (userData.uid > 0) {
            wx.showNavigationBarLoading();
            wx.showLoading({
                title: 'Loading',
                mask: true
            });
            wx.request({
                url: app.globalData.urlApi + 'api.php?object=content&action=testReviewed&listing_id=' + tmp.listing_id + '&code=' + userData.wechatId,
                method: 'GET',
                success: function(res) {
                    if (res.data.obj.result) {
                        wx.showModal({
                            title: 'Already reviewed',
                            content: 'You already reviewed on this, thank you.',
                            showCancel: false,
                            confirmText: 'Ok',
                            success: function(res) {},
                            fail: function(res) {},
                            complete: function(res) {},
                        })
                    } else {
                        that.setData({
                            dataPost: tmp
                        });
                        that.sendData();
                    }
                },
                fail: function(res) {},
                complete: function(res) {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                },
            })
        } else {
            that.setData({
                dataPost: tmp
            });
            that.sendData();
        }
    },

    //select a listing of a review
    selectReview: function(e) {
        var that = this;
        var tmp = this.data.dataPost;
        tmp.listing_id = e.currentTarget.dataset.id;
        tmp.review = 1;
        tmp.type = 'review';

        //test if already reviewed
        var userData = user.getUser();
        if (userData.uid > 0) {
            wx.showNavigationBarLoading();
            wx.showLoading({
                title: 'Loading',
                mask: true
            });
            wx.request({
                url: app.globalData.urlApi + 'api.php?object=content&action=testReviewed&listing_id=' + tmp.listing_id + '&code=' + userData.wechatId,
                method: 'GET',
                success: function(res) {
                    if (res.data.obj.result) {
                        wx.showModal({
                            title: 'Already reviewed',
                            content: 'You already reviewed on this, thank you.',
                            showCancel: false,
                            confirmText: 'Ok',
                            success: function(res) {},
                            fail: function(res) {},
                            complete: function(res) {},
                        })
                    } else {
                        var items = {
                            environment: 5,
                            quality: 5,
                            service: 5,
                            price: 5,
                            expatready: 5
                        }
                        that.setData({
                            items: items,
                            dataPost: tmp,
                            action: "ranking"
                        })
                    }
                },
                fail: function(res) {},
                complete: function(res) {
                    wx.hideLoading();
                    wx.hideNavigationBarLoading();
                },
            })
        } else {
            this.setData({
                dataPost: tmp,
                action: "ranking"
            })
        }
    },
    classifiedRadioChange: function(e) {
        var that = this;
        var tmp = that.data.dataPost;
        tmp.typeclass = e.detail.value;
        that.setData({
            skip: false,
            dataPost: tmp
        })
    },

    //when click on rater start
    bindchangeStars(e) {
        console.log(e);
        var tmp = this.data.rating;
        tmp[e.currentTarget.id] = e.detail.value;
        this.setData({
            rating: tmp
        })
    },

    //back button pressed
    back(e) {
        this.setData({
            action: e.currentTarget.dataset.action
        })
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;

        if (typeof options.type != 'undefined') {
            that.setData({
                dataPost: {
                    type: options.type
                }
            })
        }
        wx.showNavigationBarLoading();
        wx.showLoading({
            title: 'Loading',
            mask: true
        });
        var userData = user.getUser('/pages/addListing/addListing');

        if (userData) {
            that.setData({
                user: userData
            });
            if (userData.nickName == 'nouser') {
                wx.showModal({
                    title: 'Not logged',
                    content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
                    confirmText: "Ok",
                    cancelText: "No",
                    success: function(res) {
                        if (res.confirm) {
                            wx.redirectTo({
                                url: '../account/account'
                            })
                        }
                    }
                })
            } else if (userData.account == 'noregistered') {
                wx.showModal({
                    title: 'Account does not exist',
                    content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
                    confirmText: "Ok",
                    cancelText: "No",
                    success: function(res) {
                        if (res.confirm) {
                            wx.navigateTo({
                                url: '../account/account'
                            })
                        }
                    }
                })
            } else if (userData.account == 'registered') {
                that.setData({
                    user: userData,
                });
            }
            wx.hideLoading();
            wx.hideNavigationBarLoading();
        }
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