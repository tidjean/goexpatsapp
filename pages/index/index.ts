// GoExpats - Page d'accueil principale
// Version restaurée avec toutes les fonctionnalités

import { apiService } from '../../services/apiService';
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
}

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    canIUse: wx.canIUse('button.open-type.getUserInfo'),
    listings: [],
    feed: [],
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

  getUserInfo(e: any) {
    const { userInfo } = e.detail;
    if (userInfo) {
      this.setData({
        userInfo,
        hasUserInfo: true
      });
      userService.saveUserInfo(userInfo);
    }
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

    // Mettre à jour l'interface
    this.setData({
      appTitle: app.displayName || app.official_account,
      selectedCity: app.api,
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
      });
    } else {
      this.setData({
        appTitle: api.display_name || api.name || 'GoExpats',
        selectedCity: api.name
      });
    }

    this.loadCities();
  },

  async loadCities() {
    try {
      const response = await apiService.getCities();

      // Vérifier la structure de la réponse de l'API
      let citiesData = response;
      if (response && response.success && response.obj) {
        citiesData = response.obj;
      } else if (response && Array.isArray(response)) {
        citiesData = response;
      } else {
        // Si la réponse n'est pas dans le format attendu, utiliser des villes par défaut
        citiesData = this.getDefaultCities();
      }

      // S'assurer que citiesData est un tableau
      if (!Array.isArray(citiesData)) {
        throw new Error('Cities data is not an array');
      }

      // Transformer les villes pour correspondre au format attendu par le WXML
      const apps = citiesData.map((city: any) => ({
        api: city.api,
        name: city.name,
        displayName: city.displayName,
        official_account: city.displayName || city.name,
        status: city.active ? 1 : 0,
        active: city.active
      }));

      this.setData({
        cities: citiesData,
        apps
      });
    } catch (error) {
      console.error('Error loading cities:', error);
      // En cas d'erreur, utiliser des villes par défaut
      const defaultCities = this.getDefaultCities();

      const apps = defaultCities.map((city: any) => ({
        api: city.api,
        name: city.name,
        displayName: city.displayName,
        official_account: city.displayName || city.name,
        status: city.active ? 1 : 0,
        active: city.active
      }));

      this.setData({
        cities: defaultCities,
        apps
      });
    }
  },

  async loadData() {
    this.setData({
      loading: true,
      currentPage: 0,
      hasMoreData: true
    });

    try {
      const response = await apiService.getContentFeed(0, 20);
      const responseEvent = await apiService.getEventFeed();
      const listings = response.obj || response || [];
      promoService.getAll(0, (r: any) => {
        this.setData({ promos: r });
      });

      this.setData({
        feed: listings,
        events: responseEvent.obj || responseEvent || [],
        currentPage: 0,
        hasMoreData: listings.length >= 20
      });
    } catch (error) {
      console.error('Error loading data:', error);
      wx.showToast({
        title: 'Erreur de chargement',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  async loadMoreData() {
    if (this.data.loadingMore || !this.data.hasMoreData) {
      return;
    }

    this.setData({ loadingMore: true });

    try {
      const nextPage = this.data.currentPage + 1;
      const response = await apiService.getContentFeed(nextPage, 20);
      const newListings = response.obj || response || [];

      if (newListings.length > 0) {
        const updatedFeed = [...this.data.feed, ...newListings];
        this.setData({
          feed: updatedFeed,
          currentPage: nextPage,
          hasMoreData: newListings.length >= 20
        });
      } else {
        this.setData({ hasMoreData: false });
      }
    } catch (error) {
      console.error('Error loading more data:', error);
      wx.showToast({
        title: 'Erreur de chargement',
        icon: 'none',
        duration: 2000
      });
    } finally {
      this.setData({ loadingMore: false });
    }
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
    if (api && (api.display_name || api.name)) {
      this.setData({
        appTitle: api.display_name || api.name || 'GoExpats',
        base: api.api,
        groupsUrl: encodeURIComponent(getApp<IAppOption>().globalData.urlApi + '/wechat-groups-' + api.api)
      });
    }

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
    this.loadData();
  },

  search(e: any) {
    const searchTerm = e.detail.value;
    if (searchTerm) {
      wx.navigateTo({
        url: `/pages/search/search?q=${encodeURIComponent(searchTerm)}`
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
