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
                url: app.globalData.urlApi + 'components/com_goexpatsapi/phpqrcode/simple/thumb.jpg',
                name: 'Simple QR'
            },
            {
                url: app.globalData.urlApi + 'components/com_goexpatsapi/phpqrcode/blsquare/thumb.jpg',
                name: 'Square Text'
            },

            {
                url: app.globalData.urlApi + 'components/com_goexpatsapi/phpqrcode/bubble/thumb.jpg',
                name: 'Info Bubble'
            },
            {
                url: app.globalData.urlApi + 'components/com_goexpatsapi/phpqrcode/insert/thumb.jpg',
                name: 'Insert Text'
            },
        ],
        defaultPoster: '',
        urlApi: app.globalData.urlApi,
        miniature: 9,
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
                hex: '#4878c0'
            },
            //色相控制条的位置
            barY: 0
        },
        rpxRatio: 1,
        form: false,
        pictures: [],
        style: 1,
    },
    onChangeColor(e) {
        this.setData({
            colorData: e.detail.colorData
        })
    },
    selectStyle: function (e) {
        var that = this
        var style = e.currentTarget.dataset.style
        that.setData({
            miniature: style,
            style: e.currentTarget.dataset.style
        })
        wx.showLoading({
            title: 'Loading',
            mask: true,
        })
        if (e.currentTarget.dataset.form) {
            that.setData({
                form: true
            })
        }
        wx.showNavigationBarLoading()
        app.callApi({
            url: 'object=poster&action=poster1&style=' + that.data.style + '&id=' + that.data.id,
            success: function (res) {
                that.setData({
                    inputs: res.data.obj.inputs,
                    pictures: res.data.obj.pictures,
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

                wx.hideLoading()
                wx.hideNavigationBarLoading()
            },
            fail: function (res) {
                wx.hideLoading()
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
        data.selectedColor = that.data.colorData.pickerData.hex

        app.callApi({
            url: 'object=poster&action=poster2&style=' + that.data.style + '&id=' + that.data.id,
            method: 'POST',
            data: data,
            success: function (res) {
                // setTimeout(function() {
                that.setData({
                    showFull: true,
                    picture1: res.data.obj.url //res.tempFilePath,
                })
                // wx.downloadFile({
                //     url: res.data.obj.url, //Example only, not real resource
                //     success(res) {
                //         if (res.statusCode === 200) {
                app.loading(false)
                wx.pageScrollTo({
                    scrollTop: 99999999999,
                    duration: 1000,
                })
                // }
                // },
                // complete: function() {
                // }
            }

            // }, 5000)
            // wx.previewImage({
            //     current: '',
            //     urls: [res.data.obj.url],
            // })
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
            complete(res) {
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
                        success(res) {
                            wx.showToast({
                                title: 'Saved to album',
                                duration: 1000,
                                icon: 'success'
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
        var that = this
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
            app.globalData.urlApi + "qrcode/poster/new/" + this.data.demoImage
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

        var urls = [
            app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Poster-1.jpg',
            app.globalData.urlApi + 'components/com_goexpatsapi/howto/aides_Poster-2.jpg'
        ]
        app.demo(urls, 'poster')

        //set the ratio for the color picker
        wx.getSystemInfo({
            success(res) {
                that.setData({
                    rpxRatio: res.screenWidth / 750
                })
            }
        })

        app.callApi({
            url: 'object=poster&action=get_poster&id=' + options.id,
            success: function (res) {
                that.setData({
                    defaultPoster: res.data.obj.url
                })
            },
        })

        that.setData({
            urlApi: app.globalData.urlApi,
            id: options.id
        })

        //get the miniatures
        // app.callApi({
        //     url: 'object=poster&action=miniatures&id=' + that.data.id,
        //     success: function (r) {
        //         that.setData({
        //             miniatures: r.data.obj.urls
        //         })
        //         wx.hideLoading()
        //         wx.hideNavigationBarLoading()
        //     }
        // })

        //get the qrcode
        that.setData({
            qrcode: app.globalData.urlApi + 'index.php?option=com_goexpatsapi&object=poster&action=qrcode&id=' + options.id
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