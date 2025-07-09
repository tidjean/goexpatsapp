// GoExpats - Page d'accueil principale
// Version restaurée avec toutes les fonctionnalités

import { apiService } from '../../services/apiService';
import { userService } from '../../services/userService';

interface IndexData {
  userInfo: any | null;
  hasUserInfo: boolean;
  canIUse: boolean;
  listings: any[];
  loading: boolean;
  cities: any[];
  selectedCity: string;
}

Page({
  data: {
    userInfo: null,
    hasUserInfo: false,
    canIUse: wx.canIUse('button.open-type.getUserInfo'),
    listings: [],
    loading: false,
    cities: [],
    selectedCity: ''
  },

  onLoad() {
    console.log('Index page loaded');
    this.initPage();
  },

  onShow() {
    this.loadData();
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  initPage() {
    const app = getApp<IAppOption>();
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        hasUserInfo: true
      });
    }
    this.loadCities();
  },

  async loadData() {
    this.setData({ loading: true });
    try {
      const listings = await apiService.getListings();
      this.setData({ listings });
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

  async loadCities() {
    try {
      const cities = await apiService.getCities();
      this.setData({ cities });
    } catch (error) {
      console.error('Error loading cities:', error);
    }
  },

  onCityChange(e: any) {
    const selectedCity = e.detail.value;
    this.setData({ selectedCity });
    this.loadData();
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
  }
});
