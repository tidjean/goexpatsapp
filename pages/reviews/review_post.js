var user = require('../../services/user.js')
var reviewService = require('../../services/reviewService.js')
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        listing_id: 0,
        loading: false,
        basicEditor: true,
        user: {},
        images: [],
        review: false,
        edit: false,
        rating: {
            environment: 0,
            quality: 0,
            service: 0,
            price: 0,
            expatready: 0,
        },
        anonymous: false,

        color: '#000000',
        background: '#fffff',
        colorData: {
            //基础色相，即左侧色盘右上顶点的颜色，由右侧的色相条控制
            hueData: {
                colorStopRed: 255,
                colorStopGreen: 0,
                colorStopBlue: 0,
            },
            //选择点的信息（左侧色盘上的小圆点，即你选择的颜色）
            pickerData: {
                x: 0, //选择点x轴偏移量
                y: 480, //选择点y轴偏移量
                red: 0,
                green: 0,
                blue: 0,
                hex: '#000000'
            },
            //色相控制条的位置
            barY: 0
        },
        backgroundData: {
            //基础色相，即左侧色盘右上顶点的颜色，由右侧的色相条控制
            hueData: {
                colorStopRed: 255,
                colorStopGreen: 0,
                colorStopBlue: 0,
            },
            //选择点的信息（左侧色盘上的小圆点，即你选择的颜色）
            pickerData: {
                x: 0, //选择点x轴偏移量
                y: 0, //选择点y轴偏移量
                red: 255,
                green: 255,
                blue: 255,
                hex: '#ffffff'
            },
            //色相控制条的位置
            barY: 0
        },
        rpxRatio: 1
    },
    formSubmit: function (e) {
        var that = this

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please input a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if ((that.data.user.account != 'registered' || that.data.anonymous) && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please Enter your alias.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //loading
            app.loading()

            //prepare the data to send
            var dataPost = e.detail.value;
            dataPost.listing_id = that.data.listing_id
            dataPost.review = that.data.review
            dataPost.rating = that.data.rating
            dataPost.anonymous = that.data.anonymous
            dataPost.comment = that.data.comment

            //send the request
            user.getUser(function (userData) {

                if (that.data.edit) {
                    var url = 'object=review&action=edit';
                    dataPost.id = that.data.rid
                } else {
                    var url = 'object=review&action=add';
                }
                reviewService.setReview('')
                app.callApi({
                    url: url,
                    data: dataPost,
                    method: 'POST',
                    success: function (res) {
                        if (res.data.success) {
                            //get the last page
                            var pages = getCurrentPages()
                            if (pages.length > 1) {
                                var page = pages[pages.length - 2];
                                var red = "/" + page.route + "?id=" + page.options.id
                            } else {
                                var red = '/pages/page/go?id=' + that.data.listing_id
                            }
                            //upload the images if there is some
                            if (that.data.images.length) {
                                dataPost.reviewId = res.data.obj.id

                                var uploadTask = [];
                                var countUpFinished = 0
                                var totalCount = that.data.images.length

                                for (var i = 0; i < that.data.images.length; i++) {

                                    //send to the server
                                    uploadTask[i] = wx.uploadFile({
                                        url: app.globalData.urlApi + '/index.php?option=com_goexpatsapi&object=media&action=add&listing_id=' + dataPost.listing_id + '&review_id=' + res.data.obj.id + '&user_id=' + userData.uid + '&type=review&i=' + i + '&code=' + userData.wechatId,
                                        filePath: that.data.images[i],
                                        name: 'file',
                                        success: function (res) {
                                            var data = JSON.parse(res.data)
                                            if (data.success == false) {
                                                wx.showModal({
                                                    title: 'Oops...',
                                                    content: data.message,
                                                    confirmText: 'Ok',
                                                    showCancel: false
                                                })
                                                //remove the image from the list
                                                var tmp = that.data.images;
                                                tmp.splice(data.i, 1)
                                                that.setData({
                                                    images: tmp
                                                })

                                            }
                                            countUpFinished++
                                            if (countUpFinished == totalCount) {
                                                app.loading(false)
                                                if (that.data.anonymous) {
                                                    wx.showModal({
                                                        title: 'Complete',
                                                        content: 'Thank for your comment, we will review it very soon.',
                                                        showCancel: false,
                                                        confirmText: 'Ok',
                                                        success: function (res) {
                                                            wx.redirectTo({
                                                                url: '../index/index',
                                                            })
                                                        },
                                                    })
                                                } else {
                                                    that.setData({
                                                        notification: true,
                                                        redirection: red
                                                    })
                                                }
                                            }
                                        }
                                    })
                                }
                            } else {
                                app.loading(false)
                                if (that.data.anonymous) {
                                    wx.showModal({
                                        title: 'Complete',
                                        content: 'Thank for your comment, we will review it very soon.',
                                        showCancel: false,
                                        confirmText: 'Ok',
                                        success: function (res) {
                                            wx.redirectTo({
                                                url: '../index/index',
                                            })
                                        },
                                    })
                                } else {
                                    that.setData({
                                        notification: true,
                                        redirection: red
                                    })
                                }
                            }
                        } else {
                            app.loading(false)
                            wx.showModal({
                                title: 'Oops...',
                                content: res.data.message,
                                confirmText: 'Ok',
                                showCancel: false
                            })
                        }
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            })
        }
    },
    editor(e) {
        var that = this
        var v = e.detail.value
        wx.getSystemInfo({
            success: function (res) {
                if (res.platform != 'ios') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'This is a beta option, it may crash the mini-app.',
                        showCancel: false,
                        title: 'Beta feature',
                        success: () => {
                            that.setData({
                                basicEditor: !v
                            })
                        }
                    })
                } else {
                    that.setData({
                        basicEditor: !v
                    })
                }
            }
        })

    },
    textareaChange(e) {
        this.setData({
            comment: e.detail.value,
        })
    },
    changeDesc(e) {
        this.setData({
            comment: e.detail.html
        })
    },
    redirect: function (red) {
        app.loading(false)
        user.getUser(function (userData) {
            if (userData.is_admin) {
                app.navigate2({
                    url: red,
                })
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Moderation',
                    content: 'Your post will be moderate by our team before being published',
                    confirmText: 'Ok',
                    showCancel: false,
                    success: function (res) {
                        app.navigate2({
                            url: red,
                        })
                    },
                    fail: function (res) {},
                    complete: function (res) {},
                })
            }
        })
    },
    addPicture: function () {
        var that = this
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
    DelImg(e) {
        var that = this
        var tmp = that.data.images;
        tmp.splice(e.currentTarget.dataset.i, 1)
        that.setData({
            images: tmp
        })
        wx.setStorageSync('images', that.data.images)
    },
    ViewImage(e){
        var that = this
        wx.previewImage({
            current: that.data.images[e.currentTarget.dataset.i],
            urls: that.data.images,
        })
    },
    imageClick: function (e) {
        var that = this
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function (res) {
                if (res.confirm) {
                    wx.previewImage({
                        current: that.data.images[e.currentTarget.dataset.i],
                        urls: that.data.images,
                    })
                } else {
                    var tmp = that.data.images;
                    tmp.splice(e.currentTarget.dataset.i, 1)
                    that.setData({
                        images: tmp
                    })
                }
            },
            fail: function (res) {},
            complete: function (res) {},
        })
    },
    bindchangeStars(e) {
        var tmp = this.data.rating;
        tmp[e.currentTarget.id] = e.detail.value;
        this.setData({
            rating: tmp
        })
    },
    gallery() {
        var that = this
        app.navigate2({
            url: '/pages/gallery/gallery?id=' + that.data.listing_id + '&rid=' + that.data.rid,
        })
    },
    isAnonymous(e) {
        this.setData({
            anonymous: !this.data.anonymous
        })
    },

    ////////EDITOR

    onEditorReady() {
        const that = this
        wx.createSelectorQuery().select('#editor').context(function (res) {
            that.editorCtx = res.context
            that.editorCtx.setContents({
                html: that.data.comment
            })
        }).exec()
    },

    undo() {
        this.editorCtx.undo()
    },
    redo() {
        this.editorCtx.redo()
    },

    format(e) {
        var that = this
        let {
            name,
            value
        } = e.target.dataset

        if (name == "color") {
            var colorData = that.data.colorData
            colorData.pickerData.hex = that.data.color
            this.setData({
                colorData,
                colorType: 'color',
                showColor: true
            })
        } else if (name == "backgroundColor") {
            var colorData = that.data.colorData
            colorData.pickerData.hex = that.data.background
            this.setData({
                colorData,
                colorType: 'background',
                showbackground: true
            })
        } else {
            if (!name) return
            this.editorCtx.format(name, value)
        }

    },
    onChangeColor(e) {
        this.setData({
            colorData: e.detail.colorData,
            color: e.detail.colorData.pickerData.hex
        })
        this.editorCtx.format('color', e.detail.colorData.pickerData.hex)
    },
    onChangeColorB(e) {
        this.setData({
            backgroundData: e.detail.colorData,
            background: e.detail.colorData.pickerData.hex
        })
        this.editorCtx.format('backgroundColor', e.detail.colorData.pickerData.hex)
    },
    onStatusChange(e) {
        const formats = e.detail
        this.setData({
            formats
        })
    },
    insertDivider() {
        this.editorCtx.insertDivider({})
    },
    removeFormat() {
        this.editorCtx.removeFormat()
    },
    insertImage() {
        const that = this
        wx.chooseImage({
            count: 1,
            success: function (images) {
                var mediaService = require('../../services/mediaService.js')
                var s = wx.getStorageSync('dataPost')
                var lid = 0
                var rid = 0
                var type = 'listing'
                if (s.id > 0) {
                    lid = s.id
                }
                mediaService.addMediaTmp(lid, rid, type, images.tempFilePaths[0], (r) => {
                    app.loading(false)
                    that.editorCtx.insertImage({
                        src: r.url,
                    })
                })
            }
        })
    },
    /////////EDITOR END

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this

        var title = reviewService.getReview()
        if (title) {
            that.setData({
                title: title,
            })
        }

        that.setData({
            listing_id: options.id,
            urlApi: app.globalData.urlApi,
            review: options.review
        })

        user.getUser(function (userData) {
            if (userData.account != 'registered') {
                that.setData({
                    login: true
                })
            } else {
                that.setData({
                    uid: userData.uid,
                    user: userData
                })

                if (options.rid > 0) {
                    that.setData({
                        loading: true
                    })
                    app.callApi({
                        url: 'object=review&action=get&id=' + options.rid,
                        success: function (res) {
                            that.setData({
                                edit: true,
                                rating: res.data.obj.rating,
                                title: res.data.obj.title,
                                comment: res.data.obj.comments,
                                rid: options.rid,
                                id: res.data.obj.pid,
                                listing_id: res.data.obj.pid
                            })
                        },
                        fail: function (res) {},
                        complete: function (res) {
                            that.setData({
                                loading: false
                            })
                        },
                    })
                }
            }
            wx.getSystemInfo({
                success(res) {
                    that.setData({
                        rpxRatio: res.screenWidth / 750,
                        onChangeColor: that.onChangeColor,
                        onChangeColorB: that.onChangeColorB
                    })
                }
            })
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {

    }
})