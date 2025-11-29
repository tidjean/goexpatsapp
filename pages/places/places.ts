// Converted from JS to TS
// TODO: Add proper TypeScript types

const user = require('../../services/userService')
const placeService = require('../../services/placeService.js')

Page({
	data: {
		CustomBar: getApp<IAppOption>().globalData.CustomBar,
		markers: [],
		points: [],
		placesFirst: [],
		placesSecond: [],
		place: '',
		page: 0,
		tags: [],
		tagIndex: 0,
		vote: {},
		district: 0,
		lastTag: -1,
		lastTagText: "",
		name: '',
		districts: ['districts'],
		gal: {},
		latitude: 0,
		longitude: 0,
		next: true,
		user: {},
		api: ''
	},
	setPlaces(places) {
		// Defensive: ensure places is an array
		if (!Array.isArray(places)) {
			places = []
		}
		const first = []
		const second = []
		let end = 3
		if (places.length < 3) {
			end = places.length
		}
		for (let i = 0; i < end; i++) {
			first.push(places[i])
		}
		places = places.slice(0, 10)
		for (let j = 3; j < places.length; j++) {
			second.push(places[j])
		}
		this.setData({
			placesFirst: first,
			placesSecond: second
		})
	},
	clear() {
		const that = this
		that.setData({
			query: ''
		})
	},
	searchE(e) {
		const that = this
		that.setData({
			name: e.detail.value
		})
		that.search(e.detail.value)
	},
	search(name) {
		const that = this
		const url = 'places'
		const queryParams: any = {}

		const listing_ids = [] //list of the ids to not double the markers

		if (name != '' && name != undefined) {
			queryParams.name = name
		} else {
			// Only include tag parameter if lastTag is not -1 (the special 'no category' value)
			if (that.data.lastTag && that.data.lastTag !== -1 && that.data.lastTag !== 'all') {
				queryParams.tag = that.data.lastTag
			}
			queryParams.page = that.data.page
		}

		getApp<IAppOption>().loading()
		console.log('search for places', url, queryParams)
		getApp<IAppOption>().callApi({
			url: url,
			params: queryParams,
			success(res) {
				// Defensive: options or votes may be undefined when API returns minimal data
				try {
					const votes = res && res.data && res.data.options && res.data.options.votes ? res.data.options.votes : {};
					that.setData({
						vote: votes
					})
				} catch (e) {
					console.warn('Failed to set votes from API response', e, res);
					that.setData({ vote: {} });
				}
				that.setPlaces(res.data.obj)
				that.setData({
					markers: [],
					points: []
				})

			res.data.obj.forEach(function (entry) { // Add marker for each 20 places
				if (typeof entry.jr_longitude != 'undefined' && typeof entry.jr_latitude != 'undefined') {
					let src = null;
						entry.medias.forEach(element => {
							if (element.type == 'photo') {
								src = element.src
							}
						});
						if (src !== null) {
							that.setMarker(entry.jr_longitude, entry.jr_latitude, src, entry.id, entry.title)
							listing_ids.push(entry.id)
						}
					}
				})

				//set the scrolling off if result less than 20
				if (res.data.obj.length < 10) {
					that.setData({
						next: false
					})
				} else if (res.data.obj.length == 0 && name != '') {
					that.setData({
						page: that.data.page
					})
				}

				// Set global Data Markers
				that.setData({
					markers: that.data.markers,
					points: that.data.points,
				})
				wx.pageScrollTo({
					scrollTop: 0,
					duration: 500,
				})
			getApp<IAppOption>().loading(false)

			//get all others markers
			const dataMarker: any = {}
				if (name != '' && name != undefined) {
					dataMarker.name = name
				} else if (that.data.lastTag && that.data.lastTag !== -1 && that.data.lastTag !== 'all') {
					// only include tag when it's not the generic 'all' or -1 (no category)
					dataMarker.tag = that.data.lastTag
				}
				// placeService.getMarkers(dataMarker, res => {
				// 	console.log('additional markers:', res)
				// 	res.forEach(function (entry) {
				// 		if (typeof entry.jr_longitude != 'undefined' && typeof entry.jr_latitude != 'undefined' && !listing_ids.includes(entry.content_id_use)) {
				// 			that.setMarker(entry.jr_longitude, entry.jr_latitude, '', entry.content_id_use, '')
				// 		}
				// 	})
				// 	that.setData({
				// 		markers: that.data.markers,
				// 		points: that.data.points,
				// 	})
				// })
			}
		})
	},
	nextPage() {
		this.setData({
			page: this.data.page + 1
		})
		this.search('')
	},
	previousPage() {
		this.setData({
			page: this.data.page - 1
		})
		this.search('')
	},
	searchName(event) {
		const that = this
		getApp<IAppOption>().loading()

		that.setData({
			page: 0,
			next: true,
			markers: [],
			points: []
		})
		that.search(event.detail.value)
	},
	selectTag(event) {
		const that = this
		const val = event.currentTarget.dataset.value
		let tagValue: any = ''
		let tagText: string = ''
		if (val) {
			if (typeof val === 'object') {
				tagValue = val.value || val.id || ''
				tagText = val.text || val.name || ''
			} else {
				tagValue = String(val)
			}
		}
		this.setData({
			DrawerModalL: false,
			lastTag: tagValue,
			lastTagText: tagText,
			page: 0,
			next: true,
			markers: [],
			points: []
		})
		that.search('')
	},
	selectTagIcone(event) {
		const that = this
		this.setData({
			DrawerModalL: false,
			lastTag: event.currentTarget.dataset.id,
			lastTagText: event.currentTarget.dataset.text,

			page: 0,
			next: true,
			markers: [],
			points: []
		})
		that.search('')
	},
	selectMainTag(e) {
		this.setData({
			tagIndex: e.currentTarget.dataset.index
		})
	},
	onReachBottom() { },
	showCatory() {
		this.setData({
			DrawerModalL: true
		})
	},
	hideModal() {
		this.setData({
			DrawerModalL: false
		})
	},
	/**
	 * Find a tag (main or sub-tag) by value in the tags array
	 */
	findTagByValue(tags: any[], value: string): any {
		if (!tags || !value) return null
		
		for (let t of tags) {
			if (t.value === value) return t
			if (t.subTags && t.subTags.length) {
				for (let st of t.subTags) {
					if (st.value === value) return st
				}
			}
		}
		return null
	},

	/**
	 * Find array index of tag by its value
	 */
	findTagIndexByValue(tags: any[], value: string): number {
		if (!tags) return 0
		const idx = tags.findIndex(t => t.value == value)
		return idx !== -1 ? idx : 0
	},

	/**
	 * Load user data and set in page state
	 */
	loadUser() {
		user.getUser((userData) => {
			this.setData({
				user: userData || {},
				api: wx.getStorageSync('api')?.name || ''
			})
		})
	},

	/**
	 * Initialize tag-related data after tags are loaded
	 */
	initializeTagData(tags: any[], options: any) {
		if (!tags || tags.length === 0) {
			console.warn('No tags available')
			return
		}

		let selectedTag = this.data.lastTag
		let selectedTagText = ''

		// Override with URL parameter if provided
		if (options.tag && options.tag !== '') {
			selectedTag = options.tag
			const tagObj = this.findTagByValue(tags, options.tag)
			if (tagObj) {
				selectedTagText = tagObj.text
			}
		} else if (selectedTag && selectedTag !== -1 && selectedTag !== 'all') {
			// Use default lastTag to find text (skip if -1 or 'all')
			const tagObj = this.findTagByValue(tags, selectedTag)
			if (tagObj) {
				selectedTagText = tagObj.text
			}
		}

		// Default to -1 (no category) if no tag is selected
		if (!selectedTagText && selectedTag === -1) {
			selectedTagText = 'All Categories'
		} else if (!selectedTagText) {
			// Fallback to 'all' tag or first tag if still empty
			const allTag = this.findTagByValue(tags, 'all')
			if (allTag) {
				selectedTag = allTag.value
				selectedTagText = allTag.text
			} else {
				selectedTag = -1
				selectedTagText = 'All Categories'
			}
		}

		const correctTagIndex = selectedTag === -1 ? 0 : this.findTagIndexByValue(tags, selectedTag)

		this.setData({
			tags,
			tagIndex: correctTagIndex,
			lastTag: selectedTag,
			lastTagText: selectedTagText
		})
	},

	/**
	 * Perform initial search based on options
	 */
	performInitialSearch(options: any) {
		const searchTerm = options.search || ''
		console.log('Selected tag:', this.data.lastTag, this.data.lastTagText, searchTerm)
		this.search(searchTerm)
	},

	onLoad(options) {
		getApp<IAppOption>().onLoad()
		this.getCenterLocation()
		getApp<IAppOption>().loading()

		// Load user data
		this.loadUser()

		// Load tags and initialize
		placeService.getTags((tags) => {
			this.initializeTagData(tags, options)
			this.performInitialSearch(options)
		})
	},
	getCenterLocation() {
		const that = this
		wx.getLocation({
			type: 'wgs84',
			success(res) {
				that.setData({
					latitude: res.latitude,
					longitude: res.longitude

				})
				that.setData({
					latitude: 39.13181514,
					longitude: 117.21137531,
				})
			},
			fail() {
				that.setData({
					latitude: 39.13181514,
					longitude: 117.21137531,
				})
			},

		})
	},
	setMarker(longitude, latitude, img, id, title) {
		const that = this

		function isFloat(n) {
			return n.indexOf('.') != -1
		}

		if (latitude != 0 && longitude != 0 && isFloat(latitude) && isFloat(longitude)) {
			const tmp: any = {
				id: id,
				title: title,
				iconPath: img,
				latitude: latitude,
				longitude: longitude,
				width: 25,
				height: 25,
			}
			if (title != '') {
				tmp.callout = {
					content: title,
					padding: 15,
					display: "BYCLICK"
				}
			}
			that.data.markers.push(tmp)
			that.data.points.push({
				latitude: latitude,
				longitude: longitude
			})
			that.setData({
				markers: that.data.markers,
				points: that.data.points
			})
		}
	},
	shareFn() {
		const api = wx.getStorageSync('api')
		const that = this
	// Build share path: omit tag when it's -1 (no category) or the generic 'all' tag
	let path = '/pages/places/places' + (this.data.lastTag && this.data.lastTag !== -1 && this.data.lastTag !== 'all' ? ('?tag=' + this.data.lastTag + '&api=' + api.api) : ('?api=' + api.api))
	let title = 'Places (' + this.data.lastTagText + ')'
		let imageUrl = ''

		if (typeof that.data.shareCard == 'object') {
			path = that.data.shareCard.path
			if (that.data.shareCard.title != '') {
				title = that.data.shareCard.title
			}
			imageUrl = that.data.shareCard.image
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
	onShareAppMessage() {
		const share = this.shareFn()
		getApp<IAppOption>().logShare(share.path, 0)
		return share
	},
	onShareTimeline() {
		const share = this.shareFn()
		getApp<IAppOption>().logShare(share.path, 1)
		return share
	}
})