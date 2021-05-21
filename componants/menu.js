const languageService = require('../services/languageService.js')
var user = require('../services/user.js')
var app = getApp()

Component({
	/**
	 * 组件的属性列表
	 */
	properties: {
		display: Boolean,
		lastTouch: Number,
		offset: Number,
		height: Number,
		animeTop: Boolean,
		position: String,
		submenuH: Number,
		accountImg: String,
		animationData: Object,
		isAdmin: Boolean,
		connected: String,
		noShare: {
			type: Number,
			value: 1
		},
		market: {
			type: Boolean,
			value: false
		},
	},

	/**
	 * 组件的初始数据
	 */
	data: {
		display: 0,
		lastTouch: 0,
		offset: -1000,
		height: 0,
		animeTop: false,
		position: 'down',
		submenuH: 0,
		accountImg: '',
		animationData: {},
		isAdmin: false,
		connected: '',
		showAccountPopup: false,
		login: false,
		login2: false,
		support: app.globalData.support,
		isListing: false,
		uid: 0,
		showShareMoment: false,

		//circle menu
		isPopping: false,
		animPlace: {},
		animTicket: {},
		animEvent: {},
		animClassified: {},
		animReview: {},
		animSell: {},
		animBg: {},

		//language
		ln: {
			search: 'COMMON_SEARCH',
		}
	},

	/**
	 * 组件的方法列表
	 */
	methods: { // Inside All the methods
		goGroup: function () {
			var domaine = app.globalData.subDomain
			wx.redirectTo({
				url: '../page/iframe?url=https://' + domaine + '.goexpats.com/wechat-groups',
			})
		},
		goPlaces: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../places/places'
			})
		},
		goEvents: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../events/events'
			})
		},
		goReviews: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../reviews/reviews'
			})
		},
		goAddListing: function () {
			this.setData({
				displayAdd: true
			})
		},
		goJobs: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../classifieds/classifieds?type=job-offer'
			})
		},
		goPersonales: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../classifieds/classifieds?type=friendship-language-sports-partner'
			})
		},
		goRoomate: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../classifieds/classifieds?type=roomate'
			})
		},
		goJobSeeker: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../classifieds/classifieds?type=looking-for-a-job'
			})
		},
		goBusiness: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../arts/arts?type=0'
			})
		},
		goWhat: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../arts/arts?type=2'
			})
		},
		goHowto: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../arts/arts?type=1'
			})
		},
		goInquiries: function () {
			this.openClose()
			wx.redirectTo({
				url: '../inquiries/inquiries'
			})
		},
		goLifestyle: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '../arts/arts?type=3'
			})
		},
		goMyaccount: function () {
			var that = this
			if (that.data.uid > 0) {
				this.setData({
					showAccountPopup: !this.data.showAccountPopup
				})
			} else {
				that.setData({
					login: true
				})
			}
		},
		search: function (event) {
			this.openClose()
			wx.redirectTo({
				url: '/pages/search/search?q=' + event.detail.value,
			})
		},
		slide(e) {
			var that = this
			if (!that.data.animeTop) {
				var y = e.touches[0].clientY
				if (that.data.lastTouch == 0) {
					that.setData({
						lastTouch: e.touches[0].clientY
					})
				} else {
					var diffY = this.data.offset - (this.data.lastTouch - e.touches[0].clientY)
					if (diffY <= that.data.height && diffY >= that.data.height - 155) {

						this.setData({
							lastTouch: e.touches[0].clientY,
							offset: diffY
						})
					}
				}
			}

			//first scroll
			if (that.data.defaultOffset == 0) {
				that.setData({
					defaultOffset: e.touches[0].clientY
				})
			}
		},
		scrollToTop: function (h) {
			var that = this
			var a = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-in-out',
				delay: 0,
			})
			a.top(that.data.height - that.data.submenuH).step()
			that.setData({
				animationData: a.export(),
				position: 'top'
			})
		},
		scrollToBottom: function () {
			var that = this
			var a = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-in-out',
				delay: 0,
			})
			a.top(that.data.height).step()
			that.setData({
				animationData: a.export(),
				position: 'down'
			})
		},
		openClose() {
			if (this.data.position == 'top') {
				this.scrollToBottom()
			} else {
				this.scrollToTop()
			}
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
		showLogin() {
			this.setData({
				login2: true
			})
		},
		showShareMoment() {
			wx.showModal({
				confirmColor: 'confirmColor',
				confirmText: 'Ok',
				content: 'Click on the menu "..." on the top right, then click on "share on moment.',
				showCancel: false,
				title: 'Explain',
				success: (result) => {},
				fail: (res) => {},
				complete: (res) => {},
			})
		},

		//circle menu
		plus: function () {
			if (!this.data.isPopping) {
				//缩回动画
				this.popp()
				this.setData({
					isPopping: false
				})
			} else if (this.data.isPopping) {
				//弹出动画
				this.takeback()
				this.setData({
					isPopping: true
				})
			}
		},
		popp: function () {
			//plus顺时针旋转
			var animationPlace = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
				transformOrigin: '0  50% 0'
			})
			var animationEvent = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
			})
			var animationReview = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
				// transformOrigin: '0  50% 0'
			})
			var animationTicket = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
			})
			
			var animationClassified = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
			})
			
			var animationSell = wx.createAnimation({
				duration: 400,
				delay: 200,
				timingFunction: 'ease-out',
			})
			var animationBg = wx.createAnimation({
				duration: 200,
				timingFunction: 'ease-out',
				// transformOrigin: '0  50% 0'

			})

			wx.getSystemInfo({
				success: (result) => {
					var width = result.windowWidth / 2
					var widthIcone = 60 / 2
					animationPlace.translate(width * (-0.89) + widthIcone, 0).rotateZ(-360).opacity(1).step()
					animationEvent.translate(width * (-0.60) + widthIcone, width * -0.3).rotateZ(-360).opacity(1).step()
					animationReview.translate(width * (-0.3) + widthIcone, width * -0.5).rotateZ(-360).opacity(1).step()

					animationTicket.translate(width * 0.3, width * -0.5).rotateZ(360).opacity(1).step()
					animationClassified.translate(width * 0.6, width * -0.3).rotateZ(360).opacity(1).step()
					animationSell.translate(width * 0.89 + 0, 0).rotateZ(360).opacity(1).step()

					animationBg.scale(1, 1).opacity(1).step()

					this.setData({
						animPlace: animationPlace.export(),
						animTicket: animationTicket.export(),
						animEvent: animationEvent.export(),
						animClassified: animationClassified.export(),
						animReview: animationReview.export(),
						animSell: animationSell.export(),
						animBg: animationBg.export(),
					})
				},
			})

		},
		//收回动画
		takeback: function () {
			//plus逆时针旋转
			var animationPlace = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationTicket = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationEvent = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationClassified = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationReview = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationSell = wx.createAnimation({
				duration: 400,
				timingFunction: 'ease-out'
			})
			var animationBg = wx.createAnimation({
				duration: 50,
				delay: 400,
				timingFunction: 'ease-out'
			})

			animationTicket.translate(0, 0).rotateZ(0).opacity(0).step()
			animationEvent.translate(0, 0).rotateZ(0).opacity(0).step()
			animationClassified.translate(0, 0).rotateZ(0).opacity(0).step()
			animationReview.translate(0, 0).rotateZ(0).opacity(0).step()
			animationSell.translate(0, 0).rotateZ(0).opacity(0).step()
			animationPlace.translate(0, 0).rotateZ(0).opacity(0).step()
			animationBg.scale(0).opacity(0).step()

			this.setData({
				animBg: animationBg.export(),
				animPlace: animationPlace.export(),
				animTicket: animationTicket.export(),
				animEvent: animationEvent.export(),
				animClassified: animationClassified.export(),
				animReview: animationReview.export(),
				animSell: animationSell.export(),
			})
		},
	},

	ready: function () {
		var that = this
		var jConf = require('../appConfigLocal.js')

		var l = require("../services/languageService.js")
		Object.entries(that.data.ln).map(item => {
			l._t(item[1], r => {
				var ln = that.data.ln
				ln[item[0]] = r
				this.setData({
					ln
				})
			})
		})

		var base = app.globalData.urlApi
		var imagePath = app.globalData.imagePath
		if (typeof app.globalData.urlApi == 'undefined') {
			base = jConf.conf.urlApi
		}
		if (typeof app.globalData.imagePath == 'undefined') {
			imagePath = jConf.conf.imagePath
		}
		var url = base + imagePath + 'profile/anonymous.png'
		that.setData({
			accountImg: url,
			offset: -1000,
			height: 0,
			submenuH: 0
		})

		app.ln('COMMON_OK', () => {
			wx.getSystemInfo({
				success: function (res) {
					if (res.platform != 'ios') {
						that.setData({
							showShareMoment: true
						})
					}
					var q = wx.createSelectorQuery().in(that)
					q.select('#fixBMenu').boundingClientRect().in(that)
					q.exec((restRect) => {
						if (restRect.length > 0 && restRect[0] != null) {
							var h1 = restRect[0].height
							var q = wx.createSelectorQuery().in(that)
							q.select('#mainmenu').boundingClientRect()
							q.select('#submenu').boundingClientRect()
							q.exec((restRect) => {
								var diff = restRect[0].height + h1
								that.setData({
									offset: res.windowHeight - diff,
									height: res.windowHeight - diff,
									submenuH: restRect[1].height
								})
								that.scrollToBottom()
							})
						}
					})
				},
			})

			user.getUser(userData => {
				if (userData.account == 'registered') {
					var url = userData.userImg
					var connected = 'connected'
					that.setData({
						isAdmin: userData.isAdmin,
						isOwner: userData.isOwner,
						hasBanner: userData.hasBanner,
						accountImg: url,
						uid: userData.uid,
						userName: userData.name,
						connected,
					})
				}
				user.userGetNbNotification(function (nb) {
					that.setData({
						nbNotic: parseInt(nb.notification) + parseInt(nb.message) + parseInt(nb.stuff),
						nbMessage: parseInt(nb.message),
						nbStuff: parseInt(nb.stuff),
						nbNotification: parseInt(nb.notification),
						nbModeration: parseInt(nb.moderation)
					})
				})

				//test if we are in a listing page
				var pages = getCurrentPages()
				var route = pages[pages.length - 1].route
				var options = pages[pages.length - 1].options
				var opts = ''
				for (const [key, value] of Object.entries(options)) {
					opts += key + '=' + value
				}
				// opts = opts.substring(0, opts.length - 1)
				if (opts.length > 0) {
					route += '?' + opts
				}
				that.setData({
					path: route
				})

				if (typeof pages[pages.length - 1].options.id != 'undefined' &&
					(route.includes('places/place') ||
						route.includes('events/event') ||
						route.includes('classifieds/classified') ||
						route.includes('arts/art'))) {
					that.setData({
						isListing: true,
						lid: pages[pages.length - 1].options.id
					})
				}
			})
		})
	}
})