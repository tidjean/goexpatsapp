"use strict";
// GoExpats - Page d'accueil principale
// Version restaurée avec toutes les fonctionnalités
Object.defineProperty(exports, "__esModule", { value: true });
const apiService_1 = require("../../services/apiService");
const userService_1 = require("../../services/userService");
Page({
    data: {
        userInfo: null,
        hasUserInfo: false,
        canIUse: wx.canIUse('button.open-type.getUserInfo'),
        listings: [],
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
        groupsUrl: ''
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
        const app = getApp();
        if (app.globalData.userInfo) {
            this.setData({
                userInfo: app.globalData.userInfo,
                hasUserInfo: true
            });
        }
        // Vérifier si une ville est sélectionnée
        const api = wx.getStorageSync('api');
        if (!api || !api.name) {
            // Aucune ville sélectionnée, montrer la modal de choix
            this.loadCities().then(() => {
                this.showApps();
            });
        }
        else {
            this.setData({
                appTitle: api.display_name || api.name || 'GoExpats',
                selectedCity: api.name
            });
        }
        this.loadCities();
    },
    async loadData() {
        this.setData({ loading: true });
        try {
            const listings = await apiService_1.apiService.getFeed();
            this.setData({ feed: listings.obj });
        }
        catch (error) {
            console.error('Error loading data:', error);
            wx.showToast({
                title: 'Erreur de chargement',
                icon: 'none'
            });
        }
        finally {
            this.setData({ loading: false });
        }
    },
    async loadCities() {
        try {
            const response = await apiService_1.apiService.getCities();
            console.log('Cities API response type:', typeof response);
            console.log('Cities API response:', response);
            console.log('Is response an array?', Array.isArray(response));
            // Vérifier la structure de la réponse de l'API
            let citiesData = response;
            if (response && response.success && response.obj) {
                citiesData = response.obj;
                console.log('Using response.obj:', citiesData);
            }
            else if (response && Array.isArray(response)) {
                citiesData = response;
                console.log('Using response directly as array:', citiesData);
            }
            else {
                // Si la réponse n'est pas dans le format attendu, utiliser des villes par défaut
                console.warn('Unexpected cities response format, using default cities');
                console.log('Response was:', response);
                citiesData = this.getDefaultCities();
            }
            // S'assurer que citiesData est un tableau
            if (!Array.isArray(citiesData)) {
                throw new Error('Cities data is not an array');
            }
            // Transformer les villes pour correspondre au format attendu par le WXML
            const apps = citiesData.map((city) => ({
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
        }
        catch (error) {
            console.error('Error loading cities:', error);
            // En cas d'erreur, utiliser des villes par défaut
            const defaultCities = this.getDefaultCities();
            const apps = defaultCities.map((city) => ({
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
    onCityChange(e) {
        const selectedCity = e.detail.value;
        this.setData({ selectedCity });
        this.loadData();
    },
    getUserInfo(e) {
        const { userInfo } = e.detail;
        if (userInfo) {
            this.setData({
                userInfo,
                hasUserInfo: true
            });
            userService_1.userService.saveUserInfo(userInfo);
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
    },
    // Méthodes pour la modal de choix de ville/app
    showApps() {
        this.setData({ showAppsB: true });
    },
    onClose() {
        this.setData({ showAppsB: false });
    },
    gotoApp(e) {
        const app = e.currentTarget.dataset.api;
        if (!app)
            return;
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
            showAppsB: false
        });
        // Changer l'API dans l'app
        const appInstance = getApp();
        if (appInstance.changeAPI) {
            appInstance.changeAPI(app.api);
        }
        // Recharger les données pour la nouvelle ville
        this.loadData();
    },
    // Méthodes pour la modal de déménagement
    DontAskCity() {
        // Gérer la case "Ne plus demander"
    },
    NoVisiting() {
        this.setData({ showMovingModal: false });
    },
    yesMoving() {
        this.setData({ showMovingModal: false });
        // Traiter le déménagement
    },
    search(e) {
        const searchTerm = e.detail.value;
        if (searchTerm) {
            wx.navigateTo({
                url: `/pages/search/search?q=${encodeURIComponent(searchTerm)}`
            });
        }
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
    }
});
