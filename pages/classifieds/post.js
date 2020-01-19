// pages/classifieds/post.js
var app = getApp();

Page({

    /**
     * 页面的初始数据
     */
    data: {
        typeclass: ['Select a type'],
        district: ['Select a district'],
        indexDistrict: 0,
        indexTypeclass: 0,
        nickName: "",
        code: ""
    },

    formSubmit: function(e) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
            mask: true
        });

        //first verify all mandatory field are fild.
        var fields = "";
        if (e.detail.value.title === '') {
            fields += "-Title ";
        }
        if (e.detail.value.description === '') {
            fields += "-Description ";
        }
        if (e.detail.value.type == 0) {
            fields += "-Type ";
        }
        if (e.detail.value.district == 0) {
            fields += "-District ";
        }
        if (that.data.nickName == '' && e.detail.value.alias == 0) {
            fields += "-Alias ";
        }
        if (fields !== '') {
            wx.hideLoading();
            wx.showModal({
                title: "Fields missing",
                content: fields,
                confirmText: "Ok",
                showCancel: false
            });
        } else {
            wx.login({
                success: function(resU) {
                    //send the request
                    var data = {};
                    data.name = e.detail.value.name;
                    data.wechat = e.detail.value.wechat;
                    data.telephone = e.detail.value.telephone;
                    data.email = e.detail.value.email;
                    data.title = e.detail.value.title;
                    data.type = that.data.typeclass[e.detail.value.type];
                    data.description = e.detail.value.description;
                    data.vip = e.detail.value.vip;
                    data.district = that.data.district[e.detail.value.district];
                    if (that.data.nickName == '') {
                        data.alias = e.detail.value.alias;
                    } else {
                        data.alias = that.data.nickName;
                    }

                    var send = function(dataPost) {
                        app.callApi({
                            url: 'object=classified&action=post',
                            method: 'POST',
                            data: dataPost,
                            success: function(res) {
                                wx.hideLoading();
                                wx.showModal({
                                    title: 'Thank you',
                                    content: 'Your post was successfully submitted and wil be approuved by our admins.',
                                    success: function() {
                                        if (res.data.success) {
                                            wx.reLaunch({
                                                url: '/pages/index/index'
                                            })
                                        } else {
                                            wx.showModal({
                                                title: "Error",
                                                content: res.data.message,
                                                confirmText: "Ok",
                                                showCancel: false
                                            });
                                        }
                                    },
                                    showCancel: false,
                                    confirmText: 'Ok'
                                });
                            }
                        });
                    }
                    wx.getUserInfo({
                        success: function() {
                            data.code = resU.code;
                            send(data);
                        },
                        fail: function() {
                            data.code = '';
                            send(data);
                        }
                    });
                }
            });
        }
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
            mask: true
        })
        app.callApi({
            url: 'object=classified&action=init',
            success: function(res) {
                that.setData({
                    district: that.data.district.concat(res.data.obj),
                    typeclass: that.data.typeclass.concat(res.data.typeclass),
                })
            }
        });

        var userData = user.getUser('/pages/page/article?id=' + options.id);
        if (userData) {
            if (userData.account != 'registered') {
                wx.hideLoading();
                wx.hideNavigationBarLoading();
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
                        } else {
                            that.setData({
                                user: userData
                            });
                        }
                    }
                })
            } else {
                that.setData({
                    uid: userData.uid,
                    user: userData
                });
            }
        }

        // wx.login({
        //   success: function(resL) {
        //     wx.getUserInfo({
        //       success: function(res) {
        //         that.setData({
        //           code: resL.code
        //         });

        //         //check if the user exist in joomla
        //         var data = {
        //           code: resL.code,
        //         };
        //         app.callApi({
        //           url: 'object=user&action=get',
        //           method: 'POST',
        //           data: data,
        //           success: function(res2) {
        //             var tmp = [];
        //             if (res2.data.success === true) {
        //               that.setData({
        //                 nickName: res2.data.obj.name,
        //               });
        //             } else {
        //               //user doesnt not exist
        //               that.setData({
        //                 nickName: '',
        //               });
        //               wx.showModal({
        //                 title: 'Account does not exist',
        //                 content: 'Please click on "Ok" to create an account ( and be able to manage your posts). You may also prefer to stay anonymous',
        //                 confirmText: "Ok",
        //                 cancelText: "No",
        //                 success: function(res) {
        //                   if (res.confirm) {
        //                     wx.navigateTo({
        //                       url: '../account/account'
        //                     })
        //                   }
        //                 }
        //               })
        //             }
        //             that.setData({
        //               user: tmp
        //             });
        //             wx.hideLoading();
        //           },
        //           fail: function() {
        //             wx.hideLoading();
        //           }
        //         })
        //       },
        //       fail: function(res) {
        //         wx.hideLoading();
        //         that.setData({
        //           nickName: ''
        //         });
        //         wx.showModal({
        //           title: 'Not logged',
        //           content: 'Please click "Ok" and allow us to get your wechat nickname or you may want to stay anonymous.',
        //           confirmText: "Ok",
        //           cancelText: "No",
        //           success: function(res) {
        //             if (res.confirm) {
        //               wx.redirectTo({
        //                 url: '../account/account'
        //               })
        //             }
        //           }
        //         })
        //       }
        //     });
        //   }
        // });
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
    onHide: function() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function() {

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

    },

    selectDistrict: function(e) {
        // Set indexDistrict
        this.setData({
            indexDistrict: e.detail.value
        });
    },
    selectType: function(e) {
        // Set indexType
        this.setData({
            indexTypeclass: e.detail.value
        });
    },
})