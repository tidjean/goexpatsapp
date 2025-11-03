// GoExpats - Page d'accueil principale
// Version restaurée avec toutes les fonctionnalités

import { userService } from '../../services/userService';
import * as promoService from '../../services/promoService';

interface IndexData {
	userInfo: any | null;
	hasUserInfo: boolean;
	canIUse: boolean;
	listings: any[];
	feed: any[];
	loading: boolean;
	showLoading: boolean;
	cities: any[];
	selectedCity: string;
	appTitle: string;
	showAppsB: boolean;
	apps: any[];
	showMovingModal: boolean;
	user: any;
	newCityD: string;
	nbTickets: number;
	nbArticle: number;
	groupsUrl: string;
	currentPage: number;
	hasMoreData: boolean;
	loadingMore: boolean;
	base: string;
	mediasUrl: string;
	promos: any[];
	events: any[];
}

Page({
	data: {
		userInfo: null,
		hasUserInfo: false,
		canIUse: wx.canIUse('button.open-type.getUserInfo'),
		listings: [],
			feed: [],
			events: [],
		loading: false,
		showLoading: false,
		cities: [],
		selectedCity: '',
		appTitle: 'GoExpats',
		showAppsB: false,
		apps: [],
		showMovingModal: false,
		user: {},
		newCityD: '',
		nbTickets: 0,
		nbArticle: 0,
		groupsUrl: '',
		currentPage: 0,
		hasMoreData: true,
		loadingMore: false,
		base: '',
		mediasUrl: getApp<IAppOption>().globalData.mediasUrl || '',
		promos: []
	},

	// Méthodes pour la modal de déménagement
	DontAskCity() {
		// Gérer la case "Ne plus demander"
	},

	// Méthode de fallback pour les villes par défaut
	getDefaultCities() {
		return [
			{ api: 'tianjin', name: 'Tianjin', displayName: 'Tianjin', active: true },
			{ api: 'nanning', name: 'Nanning', displayName: 'Nanning', active: true },
			{ api: 'qingdao', name: 'Qingdao', displayName: 'Qingdao', active: true },
			{ api: 'changsha', name: 'Changsha', displayName: 'Changsha', active: true },
			{ api: 'xian', name: 'Xian', displayName: 'Xian', active: true }
		];
	},

	goFellow() {
		const app = getApp<IAppOption>();
		var api = wx.getStorageSync('api')
		app.navigate2({
			url: '/pages/page/iframe?url=' + app.globalData.urlApi + 'follow-us-' + api.api
		})
	},

	goToClassifieds() {
		wx.navigateTo({
			url: '/pages/classifieds/classifieds'
		});
	},

	goToEvents() {
		wx.navigateTo({
			url: '/pages/events/events'
		});
	},

	goToPlaces() {
		wx.navigateTo({
			url: '/pages/places/places'
		});
	},

	gotoApp(e: any) {
		const app = e.currentTarget.dataset.api;
		if (!app) return;

		// Sauvegarder la ville sélectionnée
		wx.setStorageSync('api', {
			name: app.api,
			display_name: app.displayName || app.official_account,
			active: app.active
		});

		// Mettre à jour l'interface (inclure `base` pour les templates qui l'utilisent)
		this.setData({
			appTitle: app.displayName || app.official_account,
			selectedCity: app.api,
			base: app.api,
			showAppsB: false,
			currentPage: 0,
			hasMoreData: true
		});
        

		// Changer l'API dans l'app
		const appInstance = getApp<IAppOption>();
		if (appInstance.changeAPI) {
			appInstance.changeAPI(app.api);
		}

		// Recharger les données pour la nouvelle ville
		this.loadData();
	},

	initPage() {
		const app = getApp<IAppOption>();

		// S'assurer que le loading initial est affiché
		this.setData({
			loading: true,
			showLoading: true
		});

		// Utiliser userService.getUser() au lieu de app.globalData.userInfo
		userService.getUser(userData => {
			if (userData && userData.account == 'registered') {
				this.setData({
					userInfo: {
						nickName: userData.nickname,
						avatarUrl: userData.avatar
					},
					hasUserInfo: true
				});
			}
		});

		// Vérifier si une ville est sélectionnée
		const api = wx.getStorageSync('api');
		if (!api || !api.name) {
			// Aucune ville sélectionnée, montrer la modal de choix
			this.loadCities().then(() => {
				this.showApps();
				// S'assurer que le loading est arrêté même si pas de ville
				this.setData({
					loading: false,
					showLoading: false
				});
			});
		} else {
			this.setData({
				appTitle: api.display_name || api.name || 'GoExpats',
				selectedCity: api.name
			});
			// Charger les données seulement si une ville est sélectionnée
			this.loadData();
		}

		this.loadCities();
	},

	async loadCities() {
		const that = this;
		const app = getApp<IAppOption>();
		
		// Use app.callApi to properly handle auth, tokens, and URL transformation
		app.callApi({
			url: 'city/getAll',
			success(res: any) {
				try {
					// Response structure from backend: { success: true, obj: [...], pagination?: {...} }
					let citiesData = res.data.obj || res.data || [];
					
					// Ensure citiesData is an array
					if (!Array.isArray(citiesData)) {
						throw new Error('Cities data is not an array');
					}
					
					// Transform cities to match the expected format
					const apps = citiesData.map((city: any) => ({
						api: city.code || city.api,
						name: city.name,
						displayName: city.name,
						official_account: city.name,
						status: city.active !== false ? 1 : 0,
						active: city.active !== false
					}));
					
					that.setData({
						cities: citiesData,
						apps
					});
				} catch (error) {
					console.error('[index] Error parsing cities:', error);
					// Use default cities on parsing error
					const defaultCities = that.getDefaultCities();
					const apps = defaultCities.map((city: any) => ({
						api: city.api,
						name: city.name,
						displayName: city.displayName,
						official_account: city.displayName || city.name,
						status: city.active ? 1 : 0,
						active: city.active
					}));
					that.setData({
						cities: defaultCities,
						apps
					});
				}
			},
			fail(err: any) {
				console.error('[index] Error loading cities:', err);
				// Use default cities on API error
				const defaultCities = that.getDefaultCities();
				const apps = defaultCities.map((city: any) => ({
					api: city.api,
					name: city.name,
					displayName: city.displayName,
					official_account: city.displayName || city.name,
					status: city.active ? 1 : 0,
					active: city.active
				}));
				that.setData({
					cities: defaultCities,
					apps
				});
			}
		});
	},

	async loadData() {
		const that = this;
		const app = getApp<IAppOption>();
		
		this.setData({
			loading: true,
			showLoading: true,
			currentPage: 0,
			hasMoreData: true
		});

		// Use app.callApi to get feed data with proper auth and token handling
		app.callApi({
			url: 'feed/get?page=0&limit=20',
			success(res: any) {
				try {
					const listings = res.data.obj || res.data || [];
					
					that.setData({
						feed: Array.isArray(listings) ? listings : [],
						currentPage: 0,
						hasMoreData: Array.isArray(listings) && listings.length >= 20
					});
				} catch (error) {
					console.error('[index] Error parsing feed:', error);
					that.setData({
						feed: [],
						currentPage: 0,
						hasMoreData: false
					});
					wx.showToast({
						title: 'Erreur de chargement du feed',
						icon: 'none'
					});
				}
			},
			fail(err: any) {
				console.error('[index] Error loading feed:', err);
				that.setData({
					feed: [],
					currentPage: 0,
					hasMoreData: false
				});
				wx.showToast({
					title: 'Erreur de chargement',
					icon: 'none'
				});
			},
			complete() {
				that.setData({ 
					loading: false,
					showLoading: false 
				});
			}
		});

		// Also load the events feed (legacy feed/get2)
		app.callApi({
			url: 'feed/get2',
			success(res: any) {
				try {
					const events = res.data.obj || res.data || [];
					that.setData({ events: Array.isArray(events) ? events : [] });
				} catch (error) {
					console.error('[index] Error parsing events feed:', error);
					that.setData({ events: [] });
				}
			},
			fail(err: any) {
				console.error('[index] Error loading events feed:', err);
				that.setData({ events: [] });
			}
		});
		
		// Load promos separately if available
		promoService.getAll(0, (r: any) => {
			that.setData({ promos: r || [] });
		});
	},

	async loadMoreData() {
		if (this.data.loadingMore || !this.data.hasMoreData) {
			return;
		}

		const that = this;
		const app = getApp<IAppOption>();
		
		this.setData({ loadingMore: true });

		const nextPage = this.data.currentPage + 1;
		app.callApi({
			url: `feed/get?page=${nextPage}&limit=20`,
			success(res: any) {
				try {
					const newListings = res.data.obj || res.data || [];
					
					if (Array.isArray(newListings) && newListings.length > 0) {
						const updatedFeed = [...that.data.feed, ...newListings];
						that.setData({
							feed: updatedFeed,
							currentPage: nextPage,
							hasMoreData: newListings.length >= 20
						});
					} else {
						that.setData({ hasMoreData: false });
					}
				} catch (error) {
					console.error('[index] Error parsing more feed data:', error);
					that.setData({ hasMoreData: false });
				}
			},
			fail(err: any) {
				console.error('[index] Error loading more data:', err);
				wx.showToast({
					title: 'Erreur de chargement',
					icon: 'none',
					duration: 2000
				});
			},
			complete() {
				that.setData({ loadingMore: false });
			}
		});
	},

	NoVisiting() {
		this.setData({ showMovingModal: false });
	},

	onCityChange(e: any) {
		const selectedCity = e.detail.value;
		this.setData({ selectedCity });
		this.loadData();
	},

	onClose() {
		this.setData({ showAppsB: false });
	},

	onLoad() {
		// Initialize appTitle immediately
		const api = wx.getStorageSync('api');
		if (api) {
			// `api` in storage can be either a string or an object. Older code sometimes stored
			// the city code under `name` while other places used `api`.
			let baseVal = '';
			if (typeof api === 'string') {
				baseVal = api;
			} else if (api.api) {
				baseVal = api.api;
			} else if (api.name) {
				baseVal = api.name;
			}

			this.setData({
				appTitle: api.display_name || api.name || 'GoExpats',
				base: baseVal,
				groupsUrl: encodeURIComponent(getApp<IAppOption>().globalData.urlApi + '/wechat-groups-' + baseVal)
			});
            
		}

		// S'assurer que le loading initial est affiché
		this.setData({
			loading: true,
			showLoading: true
		});

		this.initPage();
	},

	onPullDownRefresh() {
		this.loadData().then(() => {
			wx.stopPullDownRefresh();
		});
	},

	onReachBottom() {
		// Load more data when reaching the bottom of the page
		this.loadMoreData();
	},

	onShow() {
		// Ne recharger les données que si on a une ville sélectionnée
		const api = wx.getStorageSync('api');
		if (api && api.name) {
			this.loadData();
		}
	},

	search(e: any) {
		const searchTerm = e.detail.value;
		if (searchTerm && searchTerm.trim()) {
			wx.navigateTo({
				url: `/subpackage/search/search?q=${encodeURIComponent(searchTerm.trim())}`
			});
		}
	},

	// Méthodes pour la modal de choix de ville/app
	showApps() {
		this.setData({ showAppsB: true });
	},

	yesMoving() {
		this.setData({ showMovingModal: false });
		// Traiter le déménagement
	}
});
