import * as placeService from '../../services/placeService';
import { userService } from '../../services/userService';

const app = getApp<IAppOption>();

// Composant réutilisable pour le champ localisation
Component({
    properties: {
        value: {
            type: Object,
            value: {},
            observer: function (newVal, oldVal) {
                // Éviter les boucles infinies
                if (JSON.stringify(newVal) === JSON.stringify(oldVal)) return;

                this.setData({
                    locationData: newVal || {}
                });
                this.updateLocationState();
            }
        },
        map: {
            type: Object,
            value: {
                lat: 39.9042,  // Default Beijing coordinates
                long: 116.4074,
                scale: 18
            },
            observer: function (newVal, oldVal) {
                // Only process on very first initialization (when oldVal is undefined/initial)
                // After that, ignore ALL updates to prevent infinite loops with multiple instances
                if (this.data.mapInitialized) {
                    return;
                }

                // Mark as initialized after first observer call
                this.setData({ mapInitialized: true });

                // Éviter les boucles infinies
                if (JSON.stringify(newVal) === JSON.stringify(oldVal)) return;

                // Update map only on initial load
                if (this.properties.showMap && newVal &&
                    typeof newVal.lat === 'number' && typeof newVal.long === 'number') {
                    this.setData({
                        'map.lat': newVal.lat,
                        'map.long': newVal.long,
                        'map.scale': newVal.scale || 18
                    });
                    // Mettre à jour le marker pour refléter la nouvelle position
                    if (typeof this.updateMarkersFromProps === 'function') {
                        try { this.updateMarkersFromProps(); } catch (e) { /* ignore */ }
                    }
                }
            }
        },
        localAddress: {
            type: String,
            value: ''
        },
        englishAddress: {
            type: String,
            value: ''
        },
        showMap: {
            type: Boolean,
            value: false,
            observer: function (newVal, oldVal) {
                // Éviter les boucles infinies
                if (newVal === oldVal) return;

                // Si la carte devient visible, forcer la mise à jour avec les coordonnées actuelles
                if (newVal && this.properties.map &&
                    typeof this.properties.map.lat === 'number' &&
                    typeof this.properties.map.long === 'number') {

                    setTimeout(() => {
                        const mapContext = wx.createMapContext('map', this);
                        if (mapContext) {
                            try {
                                const sys = wx.getSystemInfoSync && wx.getSystemInfoSync();
                                if (!sys || sys.platform !== 'devtools') {
                                    mapContext.moveToLocation({
                                        latitude: this.properties.map.lat,
                                        longitude: this.properties.map.long
                                    });
                                }
                            } catch (err) {
                                // ignore errors in DevTools
                            }
                            // Mettre à jour le marker quand la carte est affichée
                            if (typeof this.updateMarkersFromProps === 'function') {
                                try { this.updateMarkersFromProps(); } catch (e) { /* ignore */ }
                            }
                        }
                    }, 200); // Délai plus long pour laisser la carte s'initialiser
                }
            }
        },
        delivery: {
            type: Boolean,
            value: false
        },
        physicalStore: {
            type: Boolean,
            value: false
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        }
    },

    data: {
        locationData: {} as any,
        showGetAddress: false,
        lastSentData: null as any, // Pour éviter de renvoyer les mêmes données
        markers: [] as any[],
        isUserDragging: false, // Track if user is actively dragging the map
        mapChangeTimeout: null as any, // Debounce timer for regionchange events
        mapInitialized: false // Flag to disable observer after first init
    },

    methods: {
        // Mettre à jour l'état des switches en fonction des données
        updateLocationState() {
            const data = this.data.locationData;
            let delivery = false;
            let physicalStore = false;

            if (data.location_store && Array.isArray(data.location_store)) {
                delivery = data.location_store.includes('online-service-delivery');
                physicalStore = data.location_store.includes('physical-store');
            }

            // Notify parent of delivery/physicalStore state so bound switches update
            try {
                if (typeof delivery !== 'undefined' && delivery !== this.properties.delivery) {
                    this.triggerEvent('deliverychange', { value: delivery });
                }
                if (typeof physicalStore !== 'undefined' && physicalStore !== this.properties.physicalStore) {
                    this.triggerEvent('physicalstorechange', { value: physicalStore });
                }
            } catch (e) {
                // Non-blocking: if triggerEvent fails, continue
            }

            // Déclencher le changement pour notifier le parent des modifications
            this.triggerChange();

            // Mettre à jour les markers après avoir synchronisé data
            this.updateMarkers();
        },

        // Gérer le changement des switches de localisation
        onLocationSwitch(e: WechatMiniprogram.SwitchChange) {
            const value = e.detail.value;
            const key = e.currentTarget.dataset.location;
            const locationData = { ...this.data.locationData };

            if (typeof locationData.location_store === 'undefined') {
                locationData.location_store = [key];
            } else {
                if (!value) {
                    const index = locationData.location_store.indexOf(key);
                    if (index > -1) {
                        locationData.location_store.splice(index, 1);
                    }
                } else {
                    if (!locationData.location_store.includes(key)) {
                        locationData.location_store.push(key);
                    }
                }
            }

            // Mettre à jour l'état local
            if (key === 'online-service-delivery') {
                // Déclencher l'événement pour mettre à jour la propriété delivery du parent
                this.triggerEvent('deliverychange', { value: value });
            } else if (key === 'physical-store') {
                // Déclencher l'événement pour mettre à jour la propriété physicalStore du parent
                this.triggerEvent('physicalstorechange', { value: value });

                if (value) {
                    this.initializeMap();
                } else {
                    this.triggerEvent('showmapchange', { value: false });
                }
            }

            this.setData({ locationData: locationData });
            this.triggerChange();
        },

        // Initialiser la carte
        initializeMap() {
            const that = this;

            // D'abord vérifier si on a déjà des coordonnées dans la propriété map
            if (that.properties.map &&
                typeof that.properties.map.lat === 'number' &&
                typeof that.properties.map.long === 'number' &&
                !isNaN(that.properties.map.lat) &&
                !isNaN(that.properties.map.long)) {

                // Les coordonnées existent déjà dans la propriété map, activer showMap et forcer mise à jour
                that.triggerEvent('showmapchange', { value: true });

                // Mettre à jour les markers pour centrer le pin
                that.updateMarkersFromProps();

                // Forcer la mise à jour de la carte après un délai pour qu'elle soit rendue
                setTimeout(() => {
                    const mapContext = wx.createMapContext('map', that);
                    if (mapContext) {
                        try {
                            const sys = wx.getSystemInfoSync && wx.getSystemInfoSync();
                            if (!sys || sys.platform !== 'devtools') {
                                mapContext.moveToLocation({
                                    latitude: that.properties.map.lat,
                                    longitude: that.properties.map.long
                                });
                            }
                        } catch (err) {
                            // ignore in DevTools
                        }
                    }
                }, 300);
                return;
            }

            // Sinon, récupérer les coordonnées depuis l'utilisateur ou l'API
            userService.getUser(function (user) {
                let lat, long;
                if (user.location && user.location.jr_latitude !== 0 && user.location.jr_longitude !== 0) {
                    lat = user.location.jr_latitude;
                    long = user.location.jr_longitude;
                } else {
                    const api = wx.getStorageSync('api');
                    lat = api.latitude;  // Default to Beijing
                    long = api.longitude;
                }
            });
        },

        // Gérer les changements de la carte
        onMapChange(e: WechatMiniprogram.CustomEvent) {
            // Ensure map data is valid before proceeding
            if (!this.properties.map || typeof this.properties.map.lat === 'undefined' || typeof this.properties.map.long === 'undefined') {
                return;
            }

            const ctx = wx.createMapContext('map', this);
            // Determine the phase of the regionchange event. Some environments
            // deliver the phase in `e.type` (begin/end) while others use
            // `e.detail.type`. Accept either.
            const phase = (e && (e.type === 'end' ? 'end' : (e.detail && e.detail.type) || e.type));

            // Mark that user is dragging on 'begin', clear on 'end'
            if (phase === 'begin') {
                this.setData({ isUserDragging: true });
                // Clear any pending debounce timer
                if (this.data.mapChangeTimeout) {
                    clearTimeout(this.data.mapChangeTimeout);
                }
                return;
            }

            if (phase === 'end' && this.properties.showMap && ctx && typeof ctx.getCenterLocation === 'function') {
                // Clear previous timeout and debounce by 500ms
                if (this.data.mapChangeTimeout) {
                    clearTimeout(this.data.mapChangeTimeout);
                }

                const timeoutId = setTimeout(() => {
                    ctx.getCenterLocation({
                        success: (loc) => {
                            // Validate location data before using it
                            if (loc && typeof loc.latitude === 'number' && typeof loc.longitude === 'number') {
                                const locationData = { ...this.data.locationData };
                                locationData.location = {
                                    jr_latitude: loc.latitude,
                                    jr_longitude: loc.longitude,
                                };

                                // Preserve the current zoom level from the event detail
                                const currentScale = (e && e.detail && e.detail.scale) || this.properties.map.scale || 18;

                                this.setData({
                                    locationData: locationData,
                                    showGetAddress: true,
                                    isUserDragging: false, // Clear drag flag when done
                                    'map.lat': loc.latitude,
                                    'map.long': loc.longitude,
                                    'map.scale': currentScale, // Preserve zoom level
                                    mapChangeTimeout: null
                                });
                                // Mettre à jour les markers pour refléter la nouvelle position
                                this.updateMarkers();
                                // DO NOT call triggerChange() here—it causes parent re-render loop
                                // Only send data when user explicitly clicks "Get Address" button
                            } else {
                                console.warn('Invalid location data received from map');
                                this.setData({ 
                                    isUserDragging: false,
                                    mapChangeTimeout: null
                                });
                            }
                        },
                        fail: (err) => {
                            this.setData({ 
                                isUserDragging: false,
                                mapChangeTimeout: null
                            });
                        }
                    });
                }, 500);

                this.setData({ mapChangeTimeout: timeoutId });
            }
        },

        // Mettre à jour les markers internes à partir de locationData ou des propriétés map
        updateMarkers() {
            let lat: number | undefined;
            let long: number | undefined;

            if (this.data.locationData && this.data.locationData.location) {
                lat = this.data.locationData.location.jr_latitude;
                long = this.data.locationData.location.jr_longitude;
            }

            if ((typeof lat === 'undefined' || typeof long === 'undefined') && this.properties.map) {
                lat = this.properties.map.lat;
                long = this.properties.map.long;
            }

            if (typeof lat === 'number' && typeof long === 'number' && !isNaN(lat) && !isNaN(long)) {
                const markers = [{
                    id: 1,
                    latitude: lat,
                    longitude: long,
                    iconPath: '/pictures/infos_icons/pin.png',
                    width: 32,
                    height: 32,
                }];
                this.setData({ markers });
            }
        },

        // Mettre à jour les markers directement depuis les propriétés map
        updateMarkersFromProps() {
            if (this.properties.map && typeof this.properties.map.lat === 'number' && typeof this.properties.map.long === 'number') {
                const markers = [{
                    id: 1,
                    latitude: this.properties.map.lat,
                    longitude: this.properties.map.long,
                    iconPath: '/pictures/infos_icons/pin.png',
                    width: 32,
                    height: 32,
                }];
                this.setData({ markers });
            }
        },

        // Obtenir l'adresse depuis la position du pin
        getAddressFromPin() {
            const locationData = this.data.locationData;
            if (!locationData.location) {
                console.warn('No location data available');
                return;
            }

            placeService.getAddressFromGeo(locationData.location, (result: any) => {
                if (result && result.address) {
                    const updatedData = { ...locationData };

                    // Si une adresse existe déjà, demander confirmation
                    if (updatedData.jr_localaddress && updatedData.jr_localaddress !== '') {
                        app.showModal({
                            cancelText: "Non",
                            confirmText: "Oui",
                            content: `Remplacer l'adresse par: ${result.address}`,
                            showCancel: true,
                            title: 'Changer l\'adresse?',
                            success: (modalResult) => {
                                if (modalResult.confirm) {
                                    this.updateAddresses(result);
                                }
                            }
                        });
                    } else {
                        this.updateAddresses(result);
                    }
                }
            });
        },

        // Mettre à jour les adresses
        updateAddresses(result: any) {
            const locationData = { ...this.data.locationData };
            locationData.jr_localaddress = result.address;
            locationData.jr_englishaddress = result.pinyin || result.address;

            this.setData({
                locationData: locationData
            });
            this.triggerChange();
        },

        // Gérer la saisie des adresses
        onAddressInput(e: WechatMiniprogram.Input) {
            const field = e.currentTarget.dataset.field;
            const value = e.detail.value;
            const locationData = { ...this.data.locationData };

            locationData[field] = value;

            this.setData({ locationData: locationData });
            this.triggerChange();
        },

        // Déclencher l'événement de changement vers le parent
        triggerChange() {
            // Éviter de déclencher l'événement si les données n'ont pas changé
            const currentDataString = JSON.stringify(this.data.locationData);
            const lastDataString = JSON.stringify(this.data.lastSentData);

            console.log('[locationField] triggerChange called', { changed: currentDataString !== lastDataString });
            if (currentDataString !== lastDataString) {
                console.log('[locationField] location changed, sending to parent');
                this.setData({
                    lastSentData: JSON.parse(currentDataString) // Deep copy
                });

                this.triggerEvent('change', {
                    field: 'location',
                    value: this.data.locationData
                });
            }
        }
    },

    ready() {
        // Initialiser lastSentData pour éviter les problèmes de comparaison
        this.setData({
            lastSentData: {}
        });

        // Initialiser l'état au chargement du composant
        this.updateLocationState();

        // Si physicalStore est activé dans les données, initialiser la carte
        const data = this.data.locationData;
        // location_store peut être une chaîne '*physical-store*' ou un tableau
        let hasPhysical = false;
        if (data && typeof data.location_store !== 'undefined') {
            if (Array.isArray(data.location_store)) {
                hasPhysical = data.location_store.includes('physical-store');
            } else if (typeof data.location_store === 'string') {
                hasPhysical = data.location_store.indexOf('physical-store') !== -1;
            }
        }
        if (hasPhysical) {
            // Ensure parent knows that physicalStore is active so the switch is toggled
            try {
                if (!this.properties.physicalStore) {
                    this.triggerEvent('physicalstorechange', { value: true });
                }
            } catch (e) { /* ignore */ }

            this.initializeMap();
        }
    },

    detached() {
        // Clean up any pending timeouts when component is destroyed
        if (this.data.mapChangeTimeout) {
            clearTimeout(this.data.mapChangeTimeout);
        }
    }
});
