Page({

  /**
   * 页面的初始数据
   */
  data: {
    colors: [
      "#e6194b", //red
      "#f58231",
      "#fabebe",
      "#ffd8b1",
      "#fffac8",

      "#ffe119",
      "#d2f53c",
      "#aaffc3",
      "#3cb44b",
      "#808000",

      "#008080",
      "#0082c8",
      "#46f0f0",
      "#000080",
      "#808080", //blue

      "#911eb4",
      "#f032e6",
      "#aa6e28",
      "#e6beff",
      "#800000",
    ],
    pictures: [],
    selectedColor: "#e6194b",
    style: 'bubbled',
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

  selectColor: function (e) {
    this.setData({
      selectedColor: e.currentTarget.dataset.value
    })
  },

  selectStyle: function (e) {
    this.setData({
      style: e.currentTarget.dataset.value
    })
  },
  selectPicture: function (e) {
    this.setData({
      image: e.currentTarget.dataset.index
    })
  },
  formId: function (e) {
    var that = this;
    wx.showLoading({
      title: 'Loading',
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=event&action=get&id=' + e.detail.value.id,
      success: function (res) {
        var timetmp = res.data.obj.start.split(',');
        var timetmp2 = timetmp[1].split(' ');
        console.log(res.data.obj)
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
      fail: function (res) {
        wx.hideLoading();
      }
    });
  },
  formSubmit: function (e) {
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
    data.image = 'https://www.tianjinexpats.com/media/reviews/photos/' + that.data.pictures[that.data.image];
    data.desc = e.detail.value.desc;
    data.color = that.data.selectedColor;
    data.style = that.data.style;
    wx.request({
      url: 'https://www.tianjinexpats.com/qrcode/poster/new/create.php?id=' + that.data.id,
      method: 'POST',
      data: data,
      success: function (res) {
        console.log(res.data)
        that.setData({
          demoImage:res.data
        })
        wx.hideLoading();
      },
      fail: function (res) {
        wx.hideLoading();
      }
    });
  },
  showPicture: function () {
    var urls = [
      "https://www.tianjinexpats.com/qrcode/poster/new/"+this.data.demoImage
    ];
    wx.previewImage({
      current: '', // 当前显示图片的http链接
      urls: urls // 需要预览的图片http链接列表 
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    var that = this;
    wx.showLoading({
      title: 'Loading',
    });
    wx.request({
      url: 'https://www.tianjinexpats.com/api.php?object=event&action=get&id=' + options.id,
      success: function (res) {
        that.setData({
          id: options.id,
          title: res.data.obj.title,
          place: res.data.obj.location.name,
          price: res.data.obj.price,
          pictures: res.data.obj.pictures,
          description: res.data.obj.introtext.replace(/(<([^>]+)>)/ig, ""),
          wday: res.data.obj.wday,
          day: res.data.obj.day,
          time: res.data.obj.time,
          month: res.data.obj.month,
        });
        console.log(that.data)
        wx.hideLoading();
      },
      fail: function (res) {
        wx.hideLoading();
      }
    });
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