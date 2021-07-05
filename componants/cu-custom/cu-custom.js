const app = getApp()
Component({
	/**
	 * 组件的一些选项
	 */
	options: {
		addGlobalClass: true,
		multipleSlots: true
	},
	/**
	 * 组件的对外属性
	 */
	properties: {
		bgColor: {
			type: String,
			default: ''
		},
		isCustom: {
			type: [Boolean, String],
			default: false
		},
		isFull: {
			type: [Boolean, String],
			default: false
		},
		isBack: {
			type: [Boolean, String],
			default: false
		},
		bgImage: {
			type: String,
			default: ''
		},
	},
	/**
	 * 组件的初始数据
	 */
	data: {
		StatusBar: app.globalData.StatusBar,
		CustomBar: app.globalData.CustomBar,
		Custom: app.globalData.Custom,
		showShareMoment: false,
	},
	/**
	 * 组件的方法列表
	 */
	methods: {
		BackPage() {
			var pages = getCurrentPages()
			if (pages.length > 1) {
				wx.navigateBack({
					delta: 1
				})
			} else {
				if (pages[0].route != "pages/index/index") {
					wx.reLaunch({
						url: '/pages/index/index',
					})
				}
			}
		},
		toHome() {
			wx.reLaunch({
				url: '/pages/index/index',
			})
		},
		closePop() {
			this.setData({
				showShareMenu: false,
				displayAdd: false,
				showAccountPopup: false
			})
		},
		share() {
			if (this.data.noShare) {
				this.setData({
					showShareMenu: true
				})
			}
		},
		showShareMoment() {
			wx.showModal({
				confirmColor: 'confirmColor',
				confirmText: 'Ok',
				content: 'Click on the menu "..." on the top right, then click on "share on moment.',
				showCancel: false,
				title: 'Explain',
			})
		},

		getQrcode() {
			app.loading()
			app.callApi({
				url: 'object=poster&action=qrcodeLink&id=' + this.data.lid,
				method: "POST",
				data: {
					path: this.data.path
				},
				success: function (res) {
					app.loading(false)
					wx.previewImage({
						urls: [res.data.url],
					})
				},
			})
		},
		getLink() {
			var that = this
			wx.showModal({
				cancelText: 'Close',
				confirmText: 'Copy',
				content: this.data.path + ' - appId:' + app.globalData.appId,
				showCancel: true,
				title: 'Link',
				success(res) {
					if (res.confirm) {
						that.copyLink()
					}
				}
			})
		},
		copyLink() {
			wx.setClipboardData({
				data: this.data.path + ' - appId:' + app.globalData.appId,
			})
			wx.showToast({
				title: 'Copied.',
				icon: 'success',
				duration: 2000
			})
		},
	},
	ready() {
		var that = this

		this.setData({
			StatusBar: app.globalData.StatusBar,
			CustomBar: app.globalData.CustomBar,
			Custom: app.globalData.Custom
		})
		wx.getSystemInfo({
			success: function (res) {
				if (res.platform != 'ios') {
					that.setData({
						showShareMoment: true
					})
				}
			}
		})
	}
})