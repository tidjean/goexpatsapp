Page({

    /**
     * 页面的初始数据
     */
    data: {
        colors: [
            "#2A2464", //red
            "#38308B",
            "#473CB2",
            "#6359C8",
            "#867ED6",

            "#571F24",
            "#7E2C33",
            "#A53841",
            "#C44B56",
            "#D17179",

            "#254C1B",
            "#387228",
            "#4A9934",
            "#5BC040",
            "#7CCE65", //blue

            "#514F1D",
            "#78742A",
            "#9F9A36",
            "#C2BC46",
            "#D0CB6B",

            "#F9BB06",
            "#FBC937",
            "#FDD768",
            "#FEE49A",
            "#FFF2CC",
        ],
        pictures: [],
        selectedColor: "#2A2464",
        style: 'easy',
        id: 0,
        title: '',
        place: '',
        price: '',
        image: 0,
        description: '',
        wday: '',
        day: '',
        month: '',
        time: '',
        demoImage: ''
    },

    selectColor: function(e) {
        this.setData({
            selectedColor: e.currentTarget.dataset.value
        })
    },

    selectStyle: function(e) {
        this.setData({
            style: e.currentTarget.dataset.value
        })
    },
    selectPicture: function(e) {
        this.setData({
            image: e.currentTarget.dataset.index
        })
    },
    formId: function(e) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=event&action=get&id=' + e.detail.value.id,
            success: function(res) {
                var timetmp = res.data.obj.start.split(',');
                var timetmp2 = timetmp[1].split(' ');
                console.log(timetmp, timetmp2, res.data.start, '----')
                that.setData({
                    id: e.detail.value.id,
                    title: res.data.obj.title,
                    place: res.data.obj.location.name,
                    price: res.data.obj.price,
                    pictures: res.data.obj.pictures,
                    description: res.data.obj.introtext.replace(/(<([^>]+)>)/ig, ""),
                    wday: timetmp[0],
                    day: timetmp2[1],
                    time: timetmp2[5],
                    month: timetmp2[2],
                });
                console.log(that.data)
                wx.hideLoading();
            },
            fail: function(res) {
                wx.hideLoading();
            }
        });
    },
    formSubmit: function(e) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
        });
        var data = {};
        data.title = e.detail.value.title;
        data.place = e.detail.value.place;
        data.month = e.detail.value.month;
        data.day = e.detail.value.day;
        data.weekday = e.detail.value.wday;
        data.price = e.detail.value.price;
        data.time = e.detail.value.time;
        data.qrcode = that.data.id;
        data.image = 'https://tianjin.goexpats.com/media/reviews/photos/' + that.data.pictures[that.data.image];
        data.desc = e.detail.value.desc;
        data.color = that.data.selectedColor;
        data.style = that.data.style;
        wx.request({
            url: 'https://tianjin.goexpats.com/qrcode/poster/new/create.php?id=' + that.data.id,
            method: 'POST',
            data: data,
            success: function(res) {
                that.setData({
                    demoImage: res.data
                })
                wx.hideLoading();
            },
            fail: function(res) {
                wx.hideLoading();
            }
        });
    },
    showPicture: function() {
        var urls = [
            "https://tianjin.goexpats.com/qrcode/poster/new/" + this.data.demoImage
        ];
        wx.previewImage({
            current: '', // 当前显示图片的http链接
            urls: urls // 需要预览的图片http链接列表 
        })
    },
    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function(options) {
        var that = this;
        wx.showLoading({
            title: 'Loading',
        });
        wx.request({
            url: 'https://tianjin.goexpats.com/api.php?object=event&action=get&id=' + options.id,
            success: function(res) {
                that.setData({
                    id: options.id,
                    title: res.data.obj.title,
                    place: res.data.obj.location.name,
                    price: res.data.obj.price,
                    pictures: res.data.obj.pictures,
                    description: res.data.obj.description,
                    wday: res.data.obj.wday,
                    day: res.data.obj.day,
                    time: res.data.obj.time,
                    month: res.data.obj.month,
                });
                console.log(that.data)
                wx.hideLoading();
            },
            fail: function(res) {
                wx.hideLoading();
            }
        });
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

    }
})