// pages/classifieds/classified.js
var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var app = getApp()

Page({

	/**
	 * 页面的初始数据
	 */
	data: {
		classified: null,
		cardId: 0,
		shareCard: 0
	},
	checkNotification() {
		var that = this
		if (that.data.classified.owner) {
			wx.getSetting({
				withSubscriptions: true,
				success(res) {
					if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] != 'undefined' && res.subscriptionsSetting[app.globalData.subscription['message']] == 'reject')) {
						that.setData({
							showNoNotification: true
						})
					} else {
						that.setData({
							showNoNotification: false
						})
					}
					if (typeof res.subscriptionsSetting[app.globalData.subscription['comment_received']] == 'undefined') {
						that.setData({
							askNotification: true
						})
					} else {
						that.setData({
							askNotification: false
						})
					}
				}
			})
		}
	},
	copyMail: function () {
		wx.setClipboardData({
			data: this.data.classified.jr_emailci,
		})
		wx.showToast({
			title: 'Copy email into clipboard.',
			icon: 'success',
			duration: 2000
		})
	},
	copyWechat: function () {
		wx.setClipboardData({
			data: this.data.classified.jr_wechatci,
		})
		app.ln("MODAL_COPIED", str => {
			wx.showToast({
				title: str,
				icon: 'success',
				duration: 2000
			})
		})
	},
	openUrl: function () {
		wx.setClipboardData({
			data: this.data.classified.jr_web,
		})
		app.ln("MODAL_COPIED", str => {
			wx.showToast({
				title: str,
				icon: 'success',
				duration: 2000
			})
		})
	},
	makecall: function () {
		wx.makePhoneCall({
			phoneNumber: this.data.classified.jr_telephoneinf
		})
	},
	edit: function () {
		app.navigate2({
			url: '../addListing/addListing?id=' + this.data.classified.id,
		})
	},

	delete: function () {
		var that = this
		app.showModal({
			title: "MODAL_CONFIRM",
			content: "MODAL_DELETE_CONTENT",
			showCancel: true,
			cancelText: "MODAL_NO",
			confirmText: "MODAL_YES",
			success: function (res) {
				app.callApi({
					url: 'object=content&action=remove&id=' + that.data.classified.id,
					success: function () {
						app.ln("MODAL_SUCCESS", str => {
							wx.showToast({
								title: str,
								icon: 'success',
								image: '',
								duration: 2000,
								mask: true,
								success: function (res) {
									wx.reLaunch({
										url: '/pages/index/index',
									})
								},
							})
						})
					},
				})
			},
		})
	},
	getClassified: function (id) {
		var that = this
		classifiedService.getClassified(id, classified => {
			that.setData({
				classified
			})
			if (that.data.classified.state == 0) {
				wx.hideShareMenu({})
			}
			if (typeof that.data.classified.swap == 'object' && typeof that.data.classified.swap.match == 'object' && that.data.classified.swap.match.Mstatus == 1) {
				that.setData({
					displayMatch: true
				})
			}

			if (that.data.classified.sold == 1) {
				app.showModal({
					confirmText: 'MODAL_OK',
					content: 'CLASSIFIED_ITEM_ALREADY_SOLD',
					showCancel: false,
					title: 'CLASSIFIED_SOLD'
				})
			}

			let i = 0
			numDH()

			//GO TO COMMENT POSITION AFTER SHARE
			setTimeout(() => {
				if (that.data.cardId > 0) {
					var q = wx.createSelectorQuery()
					q.select('#reviewid-' + that.data.cardId).boundingClientRect()
					q.exec((restRect) => {
						wx.pageScrollTo({
							scrollTop: restRect[0].top,
							duration: 0,
						})
					})
				}
			}, 500);

			//Define function
			function numDH() {
				if (i < 200) {
					setTimeout(function () {
						if (that.data.classified.hits >= i) {
							that.setData({
								visiteTotal: i,
							})
						}
						if (that.data.classified.comments.length >= i) {
							that.setData({
								reviewsL: i
							})
						}

						i++
						numDH()
					}, 10)
				} else {
					that.setData({
						visiteTotal: that.data.classified.hits,
						reviewsL: that.data.classified.comments.length
					})
				}
			}
		})
	},
	goreviews() {
		var q = wx.createSelectorQuery()
		q.select('#reviews').boundingClientRect()
		q.exec((restRect) => {

			wx.pageScrollTo({
				scrollTop: restRect[0].top,
				duration: 0,
			})
		})
	},
	showPicture: function (e) {
		var urls = [];
		var index = e.currentTarget.dataset.index

		this.data.classified.pictures.forEach(function (e, i) {
			urls.push(e)
		})
		wx.previewImage({
			current: urls[index], // 当前显示图片的http链接
			urls: urls // 需要预览的图片http链接列表 
		})
	},
	goWechatDesc: function () {
		var url = encodeURIComponent(this.data.classified.readmoreWechat)
		app.navigate2({
			url: '../page/iframe?url=' + url
		})
	},
	manage() {
		var that = this
		var action = ['Manage Pictures', 'Edit', 'Remove']
		if (!that.data.classified.isCharity && that.data.classified.jr_typeclas == 'second-hand-sales') {
			action.push('Sold')
		}
		wx.showActionSheet({
			itemList: action,
			success: function (res) {
				switch (res.tapIndex) {
					case 0:
						app.navigate2({
							url: '/pages/gallery/gallery?id=' + that.data.classified.id,
						})
						break;
					case 1:
						that.edit()
						break;
					case 2:
						that.delete()
						break;
					case 3:
						that.sold()
						break;
				}
			}
		})
	},
	like() {
		var that = this
		user.getUser(function (userData) {
			if (userData.uid < 2) {
				that.setData({
					login: true
				})
			} else {
				app.loading()
				app.callApi({
					url: 'object=classified&action=like&id=' + that.data.classified.id,
					success: function (res) {
						var tmp = that.data.classified;
						tmp.like = !(tmp.like)
						that.setData({
							classified: tmp
						})

						app.ln("MODAL_SUCCESS", str => {
							wx.showToast({
								title: str,
								duration: 2000,
								mask: true,
							})
						})
					},
					complete: function () {
						app.loading(false)
					},
				})
			}
		})
	},
	moderations(e) {
		var that = this
		app.loading()
		app.callApi({
			url: 'object=listing&action=changeState&id=' + that.data.classified.id + '&state=' + e.currentTarget.dataset.state,
			success: function (res) {
				that.getClassified(that.data.classified.id)
				app.loading(false)
			}
		})
	},
	collapse() {
		var that = this
		var q = wx.createSelectorQuery()
		q.select('#desc').boundingClientRect()
		q.exec((restRect) => {
			var h = restRect[0].height
			if (h > 400) {
				that.setData({
					collapse: 'collapse'
				})
			}
		})
	},
	uncollapse() {
		var that = this
		that.setData({
			collapse: ''
		})
	},
	buy() {
		classifiedService.buy(this.data.classified.id)
	},
	sold() {
		classifiedService.sold(this.data.classified.contentid, this.data.classified.isCharity, c => {
			this.getClassified(this.data.classified.id)
		})
	},
	talk(e) {
		app.navigate2({
			url: '../messages/message?uid=' + e.currentTarget.dataset.uid,
		})
	},
	onClose() {
		this.setData({
			displayMatch: false
		})
	},
	swapAction(e) {
		switch (e.currentTarget.dataset.action) {
			case 'decline':
				classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '-2')
				this.data.classified.swap.match.Mstatus = -2
				this.setData({
					classified: this.data.classified,
					displayMatch: false
				})
				break;
			case 'confirm':
				classifiedService.changeSwapActionStatus(this.data.classified.swap.match.action_swap_id, '2')
				this.data.classified.swap.match.Mstatus = 2
				this.setData({
					classified: this.data.classified,
					displayMatch: false
				})
				break;
			case 'discuss':
				app.navigate2({
					url: '../messages/message?uid=' + this.data.classified.swap.match.user.id,
				})
				break;

			default:
				break;
		}
	},
	valideCharity(e) {
		var that = this
		var id = that.data.classified.id
		classifiedService.validateCharity(id, res => {
			if (res.success) {
				that.getClassified(id)
			}
		})
	},
	share() {
		var cu = this.selectComponent('#cu-custom')
		cu.share()
	},
	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (options) {
		console.log('id:::', options.id)

		var that = this
		that.setData({
			urlApi: app.globalData.urlApi
		})

		if (typeof options.cardId != 'undefined') {
			that.setData({
				cardId: options.cardId
			})
		}

		user.getUser(function (userData) {
			that.setData({
				user: userData
			})
			that.getClassified(options.id)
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

	shareFn() {
		var that = this
		var title = this.data.classified.title
		var path = app.getPath()

		if (this.data.classified.jr_typeclas == 'second-hand-sales') {
			if (this.data.classified.isCharity) {
				title = "Charity sale: \"" + title + "\""
			} else {
				title = "Sale: \"" + title + "\""
			}
		}
		var imageUrl = that.data.classified.pictures[0]

		if (that.data.shareCard != '') {
			path = that.data.shareCard.path
			title = 'Comment for :' + that.data.classified.title
			imageUrl =  that.data.shareCard.image
		}

		//reset the sharing card
		that.setData({
			shareCard: null
		})

		return {
			title,
			path,
			imageUrl
		}
	},
	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {
		return this.shareFn()
	},
	onShareTimeline: function () {
		return this.shareFn()
	}
})