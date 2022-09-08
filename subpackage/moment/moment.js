var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        qrcode: '',
        picture1: '',
        showFull: false,
        miniatures: [{
                url: app.globalData.mediasUrl + 'qrcode/simple.jpg',
                name: 'Simple QR'
            },
            {
                url: app.globalData.mediasUrl + 'qrcode/blsquare.jpg',
                name: 'Square Text'
            },

            {
                url: app.globalData.mediasUrl + 'qrcode/bubble.jpg',
                name: 'Info Bubble'
            },
            {
                url: app.globalData.mediasUrl + 'qrcode/insert.jpg',
                name: 'Insert Text'
            },
        ],
        defaultPoster: '',
        urlApi: app.globalData.urlApi,
        miniature: 9,
        color: '#4878c0',
        rpxRatio: 1,
        form: false,
        pictures: [],
        style: 1,
        showColor: false
    },
    showColorF() {
        wx.pageScrollTo({
            top: 0,
            duration: 0,
        })
        this.setData({
            showColor: true
        })
    },
    onChangeColor(e) {
        this.setData({
            color: e.detail.colorData.pickerData.hex
        })
    },
    selectStyle: function (e) {
        var that = this
        var style = e.currentTarget.dataset.style
        that.setData({
            miniature: style,
            style: e.currentTarget.dataset.style
        })
        app.loading()
        if (e.currentTarget.dataset.form) {
            that.setData({
                form: true
            })
        }

        app.callApi({
            url: 'poster/poster1/?style=' + that.data.style + '&id=' + that.data.id,
            success: function (res) {
                that.setData({
                    inputs: res.data.obj.inputs,
                    pictures: res.data.obj.medias,
                    image: 0,
                    form: true
                })

                //scroll a litllte to the bottom
                var q = wx.createSelectorQuery().in(that)
                q.select('#formMoment').boundingClientRect()
                q.selectViewport().scrollOffset()
                q.exec((restRect) => {
                    wx.pageScrollTo({
                        scrollTop: restRect[0].top + restRect[1].scrollTop,
                        duration: 500,
                    })
                })

                app.loading(false)
            },
            fail: function (res) {
                app.loading(false)
            }
        })
    },
    selectPicture: function (e) {
        this.setData({
            image: e.currentTarget.dataset.index
        })
    },
    reForm: function () {
        wx.pageScrollTo({
            scrollTop: 0,
            duration: 1000,
        })
    },

    formSubmit: function (e) {
        var that = this
        app.loading()
        var data = {}
        data.title = e.detail.value.input1
        data.place = e.detail.value.input4
        data.month = e.detail.value.input5
        data.day = e.detail.value.input6
        data.weekday = e.detail.value.input7
        data.price = e.detail.value.input3
        data.time = e.detail.value.input8
        data.qrcode = that.data.id
        data.image = that.data.pictures[that.data.image]
        data.description = e.detail.value.input2
        data.selectedColor = that.data.color

        app.callApi({
            url: 'poster/poster2/?style=' + that.data.style + '&id=' + that.data.id,
            method: 'POST',
            data: data,
            success: function (res) {
                console.log('----', res)
                that.setData({
                    showFull: true,
                    picture1: res.data.obj.url
                })
                app.loading(false)
                wx.pageScrollTo({
                    scrollTop: 99999999999,
                    duration: 1000,
                })
            }
        })
    },
    closeFull: function () {
        this.setData({
            showFull: false
        })
    },
    openFinalDesign: function () {
        this.setData({
            showFull: true
        })
    },
    ShowPermission() {
        var that = this
        wx.openSetting({
            complete() {
                that.setData({
                    askSavePerm: false
                })
            }
        })
    },
    savePicture: function () {
        app.loading()
        var that = this

        wx.downloadFile({
            url: that.data.picture1,
            success(res) {
                if (res.statusCode === 200) {
                    wx.saveImageToPhotosAlbum({
                        filePath: res.tempFilePath,
                        success() {
                            app.ln("MODAL_SAVED_ALBUM", str => {
                                wx.showToast({
                                    title: str,
                                    duration: 1000,
                                    icon: 'success'
                                })
                            })
                        },
                        fail(res) {
                            if (res.errMsg == "saveImageToPhotosAlbum:fail auth deny") {
                                that.setData({
                                    askSavePerm: true
                                })
                            }
                        },
                        complete: function (res) {
                            app.loading(false)
                        }
                    })
                } else {
                    app.loading(false)
                }
            },
        })
    },
    openFinal: function (e) {
        var urls = [
            this.data.qrcode,
            this.data.picture1,
        ]
        wx.previewImage({
            current: urls[e.currentTarget.dataset.pos], // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },

    showPicture: function () {
        var urls = [
            this.data.qrcode
        ]
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    openQrcode() {
        var that = this
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: [that.data.qrcode]
        })
    },
    openDefaultPoster() {
        var that = this
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: [that.data.defaultPoster]
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this

        //set the ratio for the color picker
        wx.getSystemInfo({
            success(res) {
                that.setData({
                    rpxRatio: res.screenWidth / 750
                })
            }
        })

        app.callApi({
            url: 'poster/get_poster/?id=' + options.id,
            success: function (res) {
                that.setData({
                    defaultPoster: res.data.obj.url
                })
            },
        })

        that.setData({
            urlApi: app.globalData.urlApi,
            id: options.id,
            onChangeColor: that.onChangeColor
        })

        //get the qrcode
        app.callApi({
            url: 'poster/qrcode/?id=' + options.id,
            success: res => {
                that.setData({
                    qrcode: res.data.url
                })
            }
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