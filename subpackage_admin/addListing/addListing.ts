import { userService } from '../../services/userService';
import * as listingService from '../../services/listingService';
import * as placeService from '../../services/placeService';
import * as classifiedService from '../../services/classifiedService';
import * as reviewService from '../../services/reviewService';
import * as articleService from '../../services/articleService';
import * as mediaService from '../../services/mediaService';

const app = getApp<IAppOption>()
const l = require('../../services/languageService.js')

Page({
    /**
     * 页面的初始数据
     */
    data: {
        action: 'main',
        api: '',
        basicEditor: false,
        CustomBar: app.globalData.CustomBar,
        dataPost: {},
        displayjr_businesstype: false,
        displayMainTags: false,
        displayModalForm: false,
        edit: false,
        fields: Array<Object>,
        forceCharity: false,
        hasMovedMap: false,
        image: '',
        items: null,
        isNew: true,
        ln: {},
        loading: true,
        mainTags: Array<any>(),
        mainTagsPlace: '',
        map: { lat: 39.9042, long: 116.4074, scale: 18 }, // Default to Beijing coordinates to avoid 0,0
        medias: [],
        minChartiry: 20,
        refreshKey: 0, // Pour forcer le refresh des composants
        s: {} as EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef,
        saving: false,
        showCalendar: false,
        showGetAddress: false,
        showMap: false,
        showPinModal: false,
        stepModal: 0,
        subTags: Array<any>(),
        type: '',
        user: <User>{},
        delivery: false,
        physicalStore: false
    },
    // Utilitaire pour synchroniser avec le storage seulement quand nécessaire
    syncToStorage() {
        wx.setStorageSync('dataPost', this.data.s);
    },

    // Synchroniser les états delivery et physicalStore depuis les données s.jr_status
    syncLocationStates() {
        // const s = this.data.s;
        // let delivery = false;
        // let physicalStore = false;
        // let showMap = false;
        // let map = this.data.map;

        // console.log('syncLocationStates - Current s.jr_status:', s.jr_status);
        // console.log('syncLocationStates - Current s.location:', s.location);
        // console.log('syncLocationStates - Current map:', this.data.map);

        // if (s.jr_status && Array.isArray(s.jr_status)) {
        //     delivery = s.jr_status.includes('online-service-delivery');
        //     physicalStore = s.jr_status.includes('physical-store');
        //     showMap = physicalStore; // Afficher la carte si physical store est activé
        // }

        // // Si physicalStore est activé et qu'on a des coordonnées dans s.location, les utiliser
        // if (physicalStore && s.location && 
        //     typeof s.location.jr_latitude === 'number' && 
        //     typeof s.location.jr_longitude === 'number' &&
        //     !isNaN(s.location.jr_latitude) && 
        //     !isNaN(s.location.jr_longitude)) {
            
        //     map = {
        //         lat: s.location.jr_latitude,
        //         long: s.location.jr_longitude,
        //         scale: 18
        //     };
        //     console.log('Using coordinates from s.location:', map.lat, map.long);
        // }

        // console.log('syncLocationStates - Setting:', { delivery, physicalStore, showMap, map });

        // this.setData({
        //     delivery,
        //     physicalStore,
        //     showMap,
        //     map
        // });
    },

    formSubmit(e: WechatMiniprogram.FormSubmit) {
        var that = this
        // Synchroniser avec le storage avant validation car on peut naviguer
        this.syncToStorage()
        var s = this.data.s
        let type = that.data.type
        if ((typeof s.title == 'undefined' || s.title == '') && type != 'review') {
            app.modalError("ADDLISTING_ADD_TITLE")
        } else if (type == 'classified' && (typeof s.jr_typeclas == 'undefined' || s.jr_typeclas == '')) {
            app.modalError("ADDLISTING_ADD_CLASSIFIED_TYPE")
        } else if (type == 'sell' && e.detail.value.alias == '') {
            app.modalError("ADDLISTING_ADD_SPEUDO")
        } else if (type == 'sell' && (typeof s.jr_categorysell == 'undefined' || s.jr_categorysell == '')) {
            app.modalError("ADDLISTING_ADD_CATEGORY")
        } else if (type == 'sell' && typeof s.charity != 'undefined' && s.charity.activated && (typeof s.jr_classifiedprice == 'undefined' || s.jr_classifiedprice == '')) {
            app.modalError("ADDLISTING_ADD_PRICE")
        } else if (type == 'sell' && that.data.medias.length == 0 && !that.data.edit) {
            app.modalError("ADDLISTING_ADD_IMAGE")
        } else if (type == 'place' && typeof s.jr_businesstype == 'undefined') {
            app.modalError("ADDLISTING_ADD_MAIN_TAG")
        } else if (type == 'place' && typeof s.jr_status == 'undefined') {
            app.modalError("ADDLISTING_ADD_LOCATION")
        } else if (type == 'event' && typeof s.jr_eventday == 'undefined') {
            app.modalError("ADDLISTING_ADD_DATE")
        } else if (type == 'event' && (typeof s.jr_timestart == 'undefined' || s.jr_timestart == '')) {
            app.modalError("ADDLISTING_ADD_TIME")
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            app.modalError("ADDLISTING_ADD_SPEUDO")
        } else if (type == 'review' && (typeof s.introtext == 'undefined' || s.introtext == '')) {
            app.modalError("ADDLISTING_ADD_COMMENT")
        } else if (type == 'review' && typeof s.ref == 'undefined') {
            app.modalError("ADDLISTING_ADD_LISTING_REVIEW_REF")
        } else if (type == 'article' && typeof s.tag == 'undefined') {
            app.modalError("ADDLISTING_ADD_LISTING_ARTICLE_TAG")
        } else {

            //clean event information
            if (type == 'review') {
                // Synchroniser avec le storage avant navigation
                this.syncToStorage()
                reviewService.postReview(this.data.s, (id) => {
                    wx.reLaunch({
                        url: '/subpackage_admin/addListing/marketing?type=review&id=' + id
                    })
                })
            } else {
                if (type == 'event') {
                    console.log('Post Event - Data before processing:', JSON.stringify(this.data.s));
                    if (this.data.s.jr_eventday) {
                        this.data.s.jr_eventday = this.data.s.jr_eventday.replace(/\//g, '-')
                    }
                    console.log('Post Event - jr_multidayevent:', this.data.s.jr_multidayevent);
                    switch (this.data.s.jr_multidayevent) {
                        case 'single':
                            this.data.s.jr_day2 = ''
                            this.data.s.jr_timestart2 = ''
                            this.data.s.jr_timeend2 = ''
                            this.data.s.jr_day3 = ''
                            this.data.s.jr_timestart3 = ''
                            this.data.s.jr_timeend3 = ''
                            this.data.s.jr_repeatingdays = ''
                            break;
                        case 'multiple':
                            if (this.data.s.jr_day2) this.data.s.jr_day2 = this.data.s.jr_day2.replace(/\//g, '-')
                            if (this.data.s.jr_day3) this.data.s.jr_day3 = this.data.s.jr_day3.replace(/\//g, '-')
                            this.data.s.jr_repeatingdays = ''
                            break;
                        case 'range':
                            this.data.s.jr_day2 = ''
                            this.data.s.jr_timestart2 = ''
                            this.data.s.jr_timeend2 = ''
                            this.data.s.jr_day3 = ''
                            this.data.s.jr_timestart3 = ''
                            this.data.s.jr_timeend3 = ''
                            if (this.data.s.jr_repeatingdays) this.data.s.jr_repeatingdays = this.data.s.jr_repeatingdays.replace(/\//g, '-')
                            break;
                        default:
                            break;
                    }
                    console.log('Post Event - Data after processing:', JSON.stringify(this.data.s));
                    console.log('Post Event - Medias:', this.data.medias);
                    
                    // Mettre à jour s avec les données modifiées
                    s = this.data.s;
                    // Sauvegarder les données et médias avant navigation
                    wx.setStorageSync('dataPost', s);
                    wx.setStorageSync('medias', this.data.medias);
                }
                //ask type of content
                that.afterFirstStep(type)
                // Pas besoin de storage ici, on reste sur la même page
            }
        }
    },
    postReview() {

        var tmplIds = [
            app.globalData.subscription['accept_comment'],
            app.globalData.subscription['reject_comment'],
            app.globalData.subscription['message']
        ]
        wx.requestSubscribeMessage({
            tmplIds,
            complete() { }
        })
    },
    afterFirstStep(val: string) {
        // Synchroniser les données avant navigation
        this.syncToStorage();
        
        switch (val) {
            case 'place':
                app.navigate2({
                    url: 'place3',
                })
                break;
            case 'event':
                app.navigate2({
                    url: 'event1',
                })
                break;
            case 'review': //review
                app.navigate2({
                    url: 'review1',
                })
                break;
            case 'classified':
                app.navigate2({
                    url: 'classified2',
                })
                break;
            case 'sell':
                app.navigate2({
                    url: 'classified2',
                })
                break;
            case 'article':
                app.navigate2({
                    url: 'article',
                })
                break;
        }
    },
    changeDesc(e: any) {
        // Support pour les événements des composants personnalisés
        if (e.detail && e.detail.field) {
            this.data.s[e.detail.field] = e.detail.value
        } else {
            // Support pour les événements WeChat standards
            this.data.s.introtext = e.detail.value
        }

        // Travailler directement avec this.data.s - pas de storage nécessaire

        // SOLUTION DRASTIQUE : Ne plus synchroniser automatiquement
        // Laisser les composants désynchronisés temporairement pour préserver le curseur
        // La synchronisation se fera seulement quand l'utilisateur change de composant

        // Mettre à jour SEULEMENT les données, sans toucher aux éditeurs
        this.setData({
            s: this.data.s,
        })
    },
    changeDescHTML(e: WechatMiniprogram.EditorInput) {
        this.data.s.introtext = e.detail.html
        this.setData({
            s: this.data.s,
        })
    },
    changeAnonymous(e: WechatMiniprogram.Input) {
        this.data.s.alias = e.detail.value
        this.setData({
            s: this.data.s,
        })
    },
    isAnonymous(e: WechatMiniprogram.SwitchChange) {
        this.data.s.anonymous = e.detail.value
        this.setData({
            s: this.data.s,
        })
    },

    //add picture to the librairie
    addMedia() {
        console.log('changePage')

        var that = this
        app.globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 9 - that.data.medias.length,
            mediaType: ['image', 'video'],
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false
                res.tempFiles.forEach((file: any) => {
                    var media = {
                        type: res.type,
                        src: file.tempFilePath
                    } as never;
                    that.data.medias.push(media);
                });
                // for (var i = 0; i < res.tempFilePaths.length; i++) {
                //     var check = app.checkImageExtension(res.tempFilePaths[i])
                //     if (check) {
                //     } else {
                //         app.modalError("ADDLISTING_SELECT_IMAGE")
                //     }
                // }
                that.setData({
                    medias: that.data.medias
                })
                wx.setStorageSync('medias', that.data.medias)
            }
        })
    },
    DelImg(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var tmp = that.data.medias;
        tmp.splice(e.currentTarget.dataset.i, 1)
        that.setData({
            medias: tmp
        })
        wx.setStorageSync('medias', that.data.medias)
    },
    ViewImage(e: WechatMiniprogram.BaseEvent) {
        var that = this
        wx.previewImage({
            current: that.data.medias[e.currentTarget.dataset.i],
            urls: that.data.medias,
        })
    },
    onClose() {
        this.setData({
            displayCategories: false,
            displayCharity: false,
            displaySwap: false,
            displayjr_businesstype: false,
            displayMainTags: false,
            displaySubTags: false,
            showColor: false,
            showbackground: false,
            displayContent: false,
            showCalendar: false,
            focus: false,
            showPinModal: false,
            hasMovedMap: false
        })
    },
    /**
     * Classifieds
     */
    showCategories() {
        classifiedService.getCategories((categories: any[]) => {
            app.loading(false);
            this.setData({
                displayCategories: true,
                categories
            });
        });
    },
    inputChange(e: any) {
        // Travailler directement avec this.data.s
        let field: string
        let value: any

        // Support pour les événements des composants personnalisés
        if (e.detail && e.detail.field) {
            field = e.detail.field
            value = e.detail.value
        } else {
            // Support pour les événements WeChat standards
            field = e.currentTarget.dataset.field
            value = e.detail.value
        }

        this.data.s[field] = value
        this.setData({
            s: this.data.s,
        })
    },
    getCategoryName(val: string) {
        classifiedService.getCategories(categories => {
            for (var i = 0; i < categories.length; i++) {
                if (categories[i].value == val) {
                    this.setData({
                        catName: categories[i].text
                    })
                }
            }
        })
    },
    selectCategory(e: WechatMiniprogram.BaseEvent) {
        this.data.s.jr_categorysell = e.currentTarget.dataset.val
        this.getCategoryName(e.currentTarget.dataset.val)
        this.setData({
            s: this.data.s,
            displayCategories: false,
        })
    },
    onCharity() {
        if (typeof this.data.s.charity != 'undefined' && typeof this.data.s.charity.activated && 'undefined' && this.data.s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof this.data.s.charity == 'undefined' || typeof this.data.s.charity.cid == 'undefined') {
                    this.data.s.charity.cid = charities[0].id
                }
                this.setData({
                    s: this.data.s,
                    charities,
                    displayCharity: this.data.s.charity.activated
                })
            })
        }
    },
    onChangeCharity(e: WechatMiniprogram.SwitchChange) {
        if (typeof this.data.s.charity == 'undefined') {
            this.data.s.charity = {
                activated: e.detail.value,
                percentage: 50,
                cid: 0
            }
        }
        if (typeof this.data.s.charity.csid == 'undefined') {
            this.data.s.charity.activated = e.detail.value
        }
        if (this.data.s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof this.data.s.charity == 'undefined' || typeof this.data.s.charity.cid == 'undefined' || this.data.s.charity.cid == 0) {
                    this.data.s.charity.cid = charities[0].id
                }
                this.setData({
                    s: this.data.s,
                    charities,
                    displayCharity: this.data.s.charity.activated
                })
            })
        } else {
            this.setData({
                s: this.data.s,
                displayCharity: this.data.s.charity.activated
            })
        }
    },
    onSwap() {
        var s = wx.getStorageSync('dataPost')

        if (s.swap.activated) {
            classifiedService.getCategories(categories => {

                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        }
    },
    onChangeSwap(e: WechatMiniprogram.SwitchChange) {
        var s = wx.getStorageSync('dataPost')

        if (typeof s.swap == 'undefined') {
            s.swap = {
                activated: e.detail.value,
                cids: []
            }
        }
        s.swap.activated = e.detail.value
        if (s.swap.activated) {
            classifiedService.getCategories(categories => {

                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s)
            this.setData({
                s,
                displaySwap: s.swap.activated
            })
        }
    },
    selectSwapCategory(e: WechatMiniprogram.CheckboxGroupChange) {
        var s = wx.getStorageSync('dataPost')
        var index = s.swap.cids.indexOf(e.detail.value)
        if (typeof s.swap.cids != 'object') {
            s.swap.cids = []
        }
        if (index == -1) {
            s.swap.cids.push(e.detail.value)
        } else {
            s.swap.cids.splice(index, 1)
        }
        this.setData({
            s: this.data.s
        })
    },
    selectCharity(e: WechatMiniprogram.RadioGroupChange) {
        this.data.s.charity.cid = e.detail.value
        this.setData({
            s: this.data.s
        })
    },
    charityPercentage(e: any) {
        this.data.s.charity.percentage = e.detail.value
        this.setData({
            s: this.data.s
        })
    },
    showClassifiedTypes() {
        var that = this
        app.loading()
        classifiedService.getClassifiedType(types => {
            var s = wx.getStorageSync('dataPost')

            if (typeof s.jr_typeclas != 'undefined') {
                for (var i = 0; i < types.length; i++) {
                    if (s.jr_typeclas.includes(types[i].value)) {
                        types[i].checked = true
                    }
                }
            }

            that.setData({
                items: types,
                displayjr_businesstype: true
            })
        })
    },
    classifiedRadioChange(e: WechatMiniprogram.RadioGroupChange) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s.jr_typeclas = e.detail.value;
        if (s.jr_typeclas == 'second-hand-sales') {
            that.data.type = 'sell'
        }
        wx.setStorageSync('dataPost', s)

        var typeclass = ''
        classifiedService.getClassifiedType(types => {
            types.forEach((e: any) => {
                if (e.value == s.jr_typeclas) {
                    typeclass = e.text
                }
            });
        })

        that.setData({
            s,
            forceCharity: true,
            typeclass
        })
    },
    goTAndC() {
        var urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/terms-and-conditions',
        })

    },
    readmoreCharity(e: WechatMiniprogram.BaseEvent) {
        var url = e.currentTarget.dataset.url
        var urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/' + url,
        })
    },
    recommandCharity() {
        var urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/introduce-charity',
        })
    },

    /**
     * PLACES
     */
  
    selectTag(e: WechatMiniprogram.BaseEvent) {
        var i = e.currentTarget.dataset.vindex
        var that = this
        if (typeof that.data.subTags[i].checked == 'undefined') {
            that.data.subTags[i].checked = true
        } else {
            that.data.subTags[i].checked = !that.data.subTags[i].checked
        }
        that.setData({
            subTags: that.data.subTags
        })

        var subtags = []
        for (var j = 0; j < that.data.subTags.length; j++) {
            if (typeof that.data.subTags[i].checked != 'undefined' && that.data.subTags[j].checked) {
                subtags.push(that.data.subTags[j].value)
            }
        }
        var s = wx.getStorageSync('dataPost')
        s.jr_keywords = subtags
        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })
    },
    locationSwitch(e: WechatMiniprogram.SwitchChange) {
        var that = this
        var value = e.detail.value
        var key = e.currentTarget.dataset.location
        var s = wx.getStorageSync('dataPost')

        if (typeof s.jr_status == 'undefined') {
            s.jr_status = [key]
        } else {
            if (!value) {
                s.jr_status.splice(s.jr_status.indexOf(key), 1)
            } else {
                s.jr_status.push(key)
            }
        }
        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })

        if (key == 'physical-store') {
            userService.getUser(function (user) {
                if (typeof that.data.map == 'undefined' || typeof that.data.map.lat == 'undefined' || typeof that.data.map.long == 'undefined') {
                    var lat
                    var long
                    if (user.location.jr_latitude === 0 && user.location.jr_longitude === 0 || 1) {
                        var api = wx.getStorageSync('api')
                        lat = api.latitude || 39.9042  // Default to Beijing if API lat is invalid
                        long = api.longitude || 116.4074  // Default to Beijing if API long is invalid
                    } else {
                        lat = user.location.jr_latitude
                        long = user.location.jr_longitude
                    }

                    // Validate coordinates before setting
                    if (typeof lat !== 'number' || typeof long !== 'number' || isNaN(lat) || isNaN(long)) {
                        console.warn('Invalid coordinates detected, using default Beijing coordinates');
                        lat = 39.9042;
                        long = 116.4074;
                    }

                    that.setData({
                        map: {
                            lat,
                            long,
                            scale: 18
                        }
                    })
                }
                that.setData({
                    showMap: value
                })
            })
        }
    },
    mapChange(e: WechatMiniprogram.CustomEvent) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        // Ensure map data is valid before proceeding
        if (!that.data.map || typeof that.data.map.lat === 'undefined' || typeof that.data.map.long === 'undefined') {
            console.warn('Map data is invalid, skipping mapChange operation');
            return;
        }

        var ctx = wx.createMapContext('map')
        if (e.type == 'end' && (that.data.showMap || that.data.showPinModal)) {
            ctx.getCenterLocation({
                success(loc) {
                    // Validate location data before using it
                    if (loc && typeof loc.latitude === 'number' && typeof loc.longitude === 'number') {
                        s.location = {
                            jr_latitude: loc.latitude,
                            jr_longitude: loc.longitude,
                        }
                        wx.setStorageSync('dataPost', s)
                        that.setData({ s })
                    } else {
                        console.warn('Invalid location data received from map');
                    }

                    //set the variable showgetaddress to true
                    that.setData({
                        showGetAddress: true,
                    })
                },
            })
        }
    },

    getAddressFromPin() {
        var that = this
        var s = wx.getStorageSync('dataPost')
        placeService.getAddressFromGeo(s.location, (_r: any) => {
            app.ln('ADDLISTING_OVERRIDE_ADDRESS', str => {
                if (typeof s.jr_localaddress != 'undefined' && s.jr_localaddress != '') {
                    app.showModal({
                        cancelText: "MODAL_NO",
                        confirmText: "MODAL_OK",
                        content: str + ' ' + _r.address,
                        showCancel: true,
                        title: 'Change address?',
                        success: (result) => {
                            if (result.confirm) {
                                s.jr_localaddress = _r.address
                                s.jr_englishaddress = _r.pinyin
                                wx.setStorageSync('dataPost', s)
                                that.setData({
                                    s
                                })
                            }
                        },
                    })
                } else {
                    s.jr_localaddress = _r.address
                    s.jr_englishaddress = _r.pinyin
                    wx.setStorageSync('dataPost', s)
                    that.setData({
                        s
                    })
                }
            })
        })
    },

    // Gestionnaires d'événements pour les nouveaux composants
    handleMainTagsChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            // Mettre à jour directement this.data.s
            if (data.value.mainTagValue) {
                this.data.s.jr_businesstype = data.value.mainTagValue;
            }

            // Mettre à jour les sous-tags sélectionnés
            if (data.value.subTags) {
                this.data.s.jr_keywords = data.value.subTags.map((tag: any) => tag.value || tag.id).filter((val: any) => val);
            }

            this.setData({
                s: this.data.s,
                mainTagsPlace: data.displayValue || ''
            });

            // Synchroniser les composants de la page principale si on n'est pas en modal
            if (!this.data.displayModalForm) {
                this.syncMainPageComponents();
            }
        }
    },

    // Gestionnaires pour les propriétés du composant main-tags-field
    handleMainTagsChange_new(e: any) {
        const data = e.detail;
        if (data && data.value) {
            console.log('MainTags change received:', data.value);
            this.setData({ 
                mainTags: data.value
            });
        }
    },

    handleSubTagsChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            console.log('SubTags change received:', data.value);
            this.setData({ 
                subTags: data.value
            });
        }
    },

    handleDisplayValueChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'string' && data.value !== this.data.mainTagsPlace) {
            console.log('DisplayValue change received:', data.value);
            this.setData({ 
                mainTagsPlace: data.value
            });
        }
    },

    handleShowModalChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.displayMainTags) {
            console.log('ShowModal change received:', data.value);
            this.setData({ 
                displayMainTags: data.value
            });
        }
    },

    handleLocationChange(e: any) {
        const data = e.detail;
        console.log('AddListing handleLocationChange called with:', data);
        
        if (data && data.value) {
            console.log('Location change received:', data.value);
            
            // Fusionner les données de localisation directement dans this.data.s
            Object.assign(this.data.s, data.value);

            // Si des coordonnées sont dans data.value.location, les extraire vers le niveau racine
            if (data.value.location && 
                typeof data.value.location.jr_latitude === 'number' && 
                typeof data.value.location.jr_longitude === 'number') {
                
                this.data.s.jr_latitude = data.value.location.jr_latitude;
                this.data.s.jr_longitude = data.value.location.jr_longitude;
                
                console.log('Updated coordinates:', this.data.s.jr_latitude, this.data.s.jr_longitude);
                
                // Mettre à jour la carte avec les nouvelles coordonnées
                this.setData({
                    map: {
                        lat: this.data.s.jr_latitude,
                        long: this.data.s.jr_longitude,
                        scale: 18
                    }
                });
            }

            console.log('Final s object after location change:', JSON.stringify(this.data.s));
            this.setData({ s: this.data.s });
            this.syncToStorage();

            // Synchroniser les composants de la page principale si on n'est pas en modal
            if (!this.data.displayModalForm) {
                this.syncMainPageComponents();
            }
        }
    },

    // Gestionnaire pour les changements de propriétés map depuis le composant location-field
    handleMapChange(e: any) {
        const data = e.detail;
        if (data && data.value && JSON.stringify(data.value) !== JSON.stringify(this.data.map)) {
            console.log('Map change received:', data.value);
            this.setData({ 
                map: data.value
            });
        }
    },

    // Gestionnaire pour l'affichage/masquage de la carte
    handleShowMapChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.showMap) {
            console.log('ShowMap change received:', data.value);
            this.setData({ 
                showMap: data.value
            });
        }
    },

    // Gestionnaire pour les changements de delivery
    handleDeliveryChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.delivery) {
            console.log('Delivery change received:', data.value);
            this.setData({ 
                delivery: data.value
            });
        }
    },

    // Gestionnaire pour les changements de physical store
    handlePhysicalStoreChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.physicalStore) {
            console.log('Physical store change received:', data.value);
            this.setData({ 
                physicalStore: data.value
            });
        }
    },

    handleMediaChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            // Mettre à jour les médias
            this.setData({
                medias: data.value
            });
        }
    },

    // Article-specific handlers
    handleArticleTagsChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Article tags change received:', data.value);
            this.data.s.tag = data.value;
            this.syncToStorage();
        }
    },

    handleReferenceChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Reference change received:', data.value);
            (this.data.s as ArticleDef).reference = data.value;
            this.syncToStorage();
        }
    },

    handleReadmoreChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Readmore change received:', data.value);
            (this.data.s as ArticleDef).readmoreWechat = data.value;
            this.syncToStorage();
        }
    },

    handleGetReference(e: any) {
        console.log('Get reference requested');
        this.getReference();
    },

    // Event-specific handlers
    handleEventPlaceChange(e: any) {
        const data = e.detail;
        console.log('AddListing handleEventPlaceChange called with:', data);
        
        if (data && typeof data.value !== 'undefined') {
            console.log('Event place change received:', data.value);
            
            // Store the place reference (for display purposes)
            (this.data.s as EventDef).ref = data.value;
            
            // Set jr_eventlocation to the place ID (required by API)
            if (data.value && data.value.id) {
                (this.data.s as EventDef).jr_eventlocation = data.value.id;
                console.log('Set jr_eventlocation to:', data.value.id);
            }
            
            // Extract location data if the selected place has location information
            if (data.value && data.value.location) {
                const location = data.value.location;
                console.log('Extracting location data:', location);
                
                // Update latitude and longitude if available
                if (typeof location.jr_latitude === 'number' && typeof location.jr_longitude === 'number') {
                    // API expects $_POST['location']['jr_latitude'] and $_POST['location']['jr_longitude']
                    if (!(this.data.s as EventDef).location) {
                        (this.data.s as EventDef).location = {} as LocationDef;
                    }
                    (this.data.s as EventDef).location.jr_latitude = location.jr_latitude;
                    (this.data.s as EventDef).location.jr_longitude = location.jr_longitude;
                    
                    // Also set individual fields as fallback for API compatibility
                    (this.data.s as EventDef).jr_latitude = location.jr_latitude;
                    (this.data.s as EventDef).jr_longitude = location.jr_longitude;
                    
                    console.log('Updated event coordinates in s.location:', location.jr_latitude, location.jr_longitude);
                    console.log('Updated s.location object:', (this.data.s as EventDef).location);
                    
                    // Mettre à jour aussi l'objet map pour l'affichage de la carte
                    this.setData({
                        map: {
                            lat: location.jr_latitude,
                            long: location.jr_longitude,
                            scale: 18
                        }
                    });
                    console.log('Updated map object:', this.data.map);
                }
                
                // Update address information if available
                if (location.jr_localaddress) {
                    (this.data.s as EventDef).jr_localaddress = location.jr_localaddress;
                }
                if (location.jr_englishaddress) {
                    (this.data.s as EventDef).jr_englishaddress = location.jr_englishaddress;
                }
                
                // Copy additional location properties if they exist
                if (location.name) {
                    (this.data.s as EventDef).location.name = location.name;
                }
                if (location.id) {
                    (this.data.s as EventDef).location.id = location.id;
                }
            }
            
            console.log('Final s object after event place change:', JSON.stringify(this.data.s));
            this.setData({ s: this.data.s }); // Update local state
            this.syncToStorage(); // Sync to storage
        }
    },

    handleEventTypeChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Event type change received:', data.value);
            (this.data.s as EventDef).jr_multidayevent = data.value;
            this.setData({ s: this.data.s }); // Ajouter setData pour mettre à jour l'affichage
            this.syncToStorage();
        }
    },

    handleDateChange(e: any) {
        console.log('handleDateChange called with:', e.detail);
        const data = e.detail;
        if (data && data.field && typeof data.value !== 'undefined') {
            console.log('Date change received:', data.field, data.value);
            
            if (data.field === 'dateFields') {
                // Traitement spécial pour les champs de date multiples
                const dateValues = data.value;
                Object.keys(dateValues).forEach(key => {
                    if (dateValues[key] !== '') {
                        this.data.s[key] = dateValues[key];
                        console.log('Updated', key, 'to', dateValues[key]);
                    }
                });
            } else {
                // Traitement normal pour un champ individuel
                this.data.s[data.field] = data.value;
                console.log('Updated', data.field, 'to', data.value);
            }
            
            console.log('Final s object:', JSON.stringify(this.data.s));
            this.setData({ s: this.data.s });
            this.syncToStorage();
        }
    },

    // Classified-specific handlers
    handleClassifiedTypeChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Classified type change received:', data.value);
            (this.data.s as any).jr_businesstype = data.value;
            this.syncToStorage();
        }
    },

    handlePriceChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            console.log('Price change received:', data.value);
            this.data.s[data.field || 'jr_classifiedprice'] = data.value;
            this.syncToStorage();
        }
    },

    //EVENT
    onConfirmCalendar(e: any) {
        var that = this
        var date = e.detail
        var s = that.data.s as EventDef

        function parseDate(d: any) {
            const d1 = new Date(d)
            const r = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate()
            return r
        }
        switch (s.jr_multidayevent) {
            case 'single':
                s.jr_eventday = parseDate(date)
                break;
            case 'multiple':
                if (date.length > 3) {
                    app.showModal({
                        confirmText: 'MODAL_OK',
                        content: 'CALENDAR_3_DATES_MAX',
                        showCancel: false,
                        title: 'COMMON_ERROR'
                    })
                    return
                } else {
                    var dates: string[] = []
                    date.forEach((element: any) => {
                        dates.push(parseDate(element))
                    });
                    dates = dates.sort()

                    s.jr_eventday = dates[0]

                    if (date.length > 1) {
                        s.jr_day2 = dates[1]
                    } else {
                        s.jr_day2 = ''
                    }
                    if (date.length > 2) {
                        s.jr_day3 = dates[2]
                    } else {
                        s.jr_day3 = ''
                    }
                }
                break;
            case 'range':
                if (date.length < 2) {
                    app.showModal({
                        confirmText: 'MODAL_OK',
                        content: 'CALENDAR_CHOOSE_START_AND_END',
                        showCancel: false,
                        title: 'COMMON_ERROR'
                    })
                    return
                } else {
                    var dates: string[] = []
                    date.forEach((element: any) => {
                        dates.push(parseDate(element))
                    })
                    s.jr_eventday = parseDate(dates[0])
                    s.jr_repeatingdays = parseDate(dates[1])
                }
                break;
        }
        that.setData({
            s,
            showCalendar: false
        })
        wx.setStorageSync('dataPost', s)
    },
    openCalendar() {
        var that = this
        var defaultDate: Array<number> | number;
        var s = that.data.s as EventDef
        app.loading()
        if (s.jr_eventday) {
            defaultDate = []
            var d1 = new Date(s.jr_eventday.replace(/\-/g, '/'))

            if (s.jr_multidayevent == 'single') {
                defaultDate = [d1.getTime()]
            } else if (s.jr_multidayevent == 'multiple') {
                defaultDate.push(d1.getTime())
                if (s.jr_day2) {
                    var d2 = new Date(s.jr_day2.replace(/\-/g, '/'))
                    defaultDate.push(d2.getTime())
                }
                if (s.jr_day3) {
                    var d3 = new Date(s.jr_day3.replace(/\-/g, '/'))
                    defaultDate.push(d3.getTime())
                }
            } else if (s.jr_multidayevent == 'range') {
                defaultDate.push(d1.getTime())
                if (s.jr_repeatingdays) {
                    var d4 = new Date(s.jr_repeatingdays.replace(/\-/g, '/'))
                    defaultDate.push(d4.getTime())
                } else {
                    var d4 = new Date()
                    defaultDate.push(d4.getTime())
                }
            }
        } else {
            var d = new Date()
            if (s.jr_multidayevent == 'single') {
                defaultDate = [d.getTime()]
            } else {
                defaultDate = [d.getTime()]
            }
        }
        that.setData({
            showCalendar: true,
            defaultDate
        })
        app.loading(false)
    },

    bindchangeStars(e: any) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s.rating = e.detail;
        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })
    },

    showContent() {
        this.setData({
            displayContent: true
        })
    },
    search(e: WechatMiniprogram.Input) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events'])
            that.setData({
                results: r,
                query: e.detail.value,
            })
        })
    },
    selectListing(e: WechatMiniprogram.BaseEvent) {
        var that = this
        var item = e.currentTarget.dataset.val
        var s = wx.getStorageSync('dataPost')

        s.ref = item
        if (that.data.type == 'event') {
            if (item == 'online') {
                l._t('ADDLISTING_ONLINE_EVENT', str => {
                    s.ref = {
                        id: null,
                        title: str
                    }
                    s.jr_eventlocation = 0
                })
            } else {
                s.jr_eventlocation = item.id
            }
        }

        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })
        that.onClose()
    },
    createPlace() {
        wx.setStorageSync('addPlace', true)
        this.onClose()
    },
    editWechatAd(e: WechatMiniprogram.Input) {
        var s = wx.getStorageSync('dataPost')
        s.readmoreWechat = e.detail.value
        this.setData({
            s
        })
        wx.setStorageSync('dataPost', s)
    },
    getWechatAd() {
        var that = this
        var s: ArticleDef = wx.getStorageSync('dataPost') || {} as ArticleDef;
        listingService.getReference((that.data.s as ArticleDef).readmoreWechat, (data: any) => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image as never]
            s.medias[0] = data.image
            that.setData({
                s,
                medias: [data.image as never]
            })
            that.editorCtx.setContents({
                html: s.introtext
            })
            wx.setStorageSync('dataPost', s)
        })
    },
    //get the reference for an article
    editReference(e: any) {

        var s = wx.getStorageSync('dataPost')
        s.reference = e.detail.value
        this.setData({
            s
        })
        wx.setStorageSync('dataPost', s)
    },
    getReference() {
        var that = this
        var s = wx.getStorageSync('dataPost') as ArticleDef

        listingService.getReference((that.data.s as ArticleDef).reference, (data: any) => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image as never]
            s.medias[0] = data.image
            that.setData({
                s,
                medias: [data.image as never]
            })
            that.editorCtx.setContents({
                html: s.introtext
            })
            wx.setStorageSync('dataPost', s)
        })
    },
    tagsArtcileRadioChange(e: WechatMiniprogram.RadioGroupChange) {
        var s = wx.getStorageSync('dataPost')

        s.tag = e.detail.value
        this.setData({
            s
        })
        wx.setStorageSync('dataPost', s)
    },
    pin() {
        var that = this
        that.onClose()
        var s = wx.getStorageSync('dataPost')
        // s.ref = {
        //     id: null,
        //     title: that.data.s.jr_localaddress
        // }
        s.jr_eventlocation = 0
        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })

        if (s.jr_latitude && s.jr_longitude && typeof s.jr_latitude === 'number' && typeof s.jr_longitude === 'number' && !isNaN(s.jr_latitude) && !isNaN(s.jr_longitude)) {
            that.setData({
                map: {
                    lat: s.jr_latitude,
                    long: s.jr_longitude,
                    scale: 18
                }
            })
        } else {
            userService.getUser(function (user) {
                if (typeof that.data.map == 'undefined' || typeof that.data.map.lat == 'undefined' || typeof that.data.map.long == 'undefined') {
                    var lat
                    var long
                    if (typeof user.location == 'undefined' || user.location.errMsg != 'getLocation:ok') {
                        var api = wx.getStorageSync('api')
                        lat = api.latitude || 39.9042  // Default to Beijing if API lat is invalid
                        long = api.longitude || 116.4074  // Default to Beijing if API long is invalid
                    } else {
                        lat = user.location.jr_latitude
                        long = user.location.jr_longitude
                    }

                    // Validate coordinates before setting
                    if (typeof lat !== 'number' || typeof long !== 'number' || isNaN(lat) || isNaN(long)) {
                        console.warn('Invalid coordinates detected, using default Beijing coordinates');
                        lat = 39.9042;
                        long = 116.4074;
                    }

                    that.setData({
                        map: {
                            lat,
                            long,
                            scale: 18
                        }
                    })
                }
            })
        }

        that.setData({
            showPinModal: true,
            showGetAddress: false
        })
    },
    onLoad(options) {
        var that = this
        var api = wx.getStorageSync('api')
        app.onLoad()

        if (options.type == 'article') {
            articleService.getMainTags((tags: any) => {
                that.setData({
                    tagsArticle: tags
                })
            })
        }

        userService.getUser(function (user) {
            var lat
            var long
            that.setData({
                type: options.type || '', // Allow empty type for category selection
                user: user
            })

            if (user.account == 'registered') {
                if (typeof options != 'undefined' && typeof options.review != 'undefined') {
                    if (options.review !== "1" && options.review !== "0") {
                        options.review = "0"
                    }
                    // Définir le type comme 'review' quand le paramètre review est présent
                    that.setData({
                        isReview: options.review,
                        type: 'review'
                    })
                    if (typeof options != 'undefined' && typeof options.rid != 'undefined') {
                        reviewService.getReview(Number(options.rid), (res) => {
                            if (res && res.data && res.data.success && res.data.obj) {
                                var s = res.data.obj
                                s.rid = options.rid
                                // Assurer que les propriétés nécessaires sont définies pour l'affichage
                                s.type = 'review'
                                // Si pas de propriété isReview, la définir basée sur le contexte
                                if (typeof s.isReview === 'undefined' && s.ref) {
                                    s.isReview = true // On est en mode édition de review
                                }
                                wx.setStorageSync('dataPost', s)
                                that.setData({
                                    s,
                                    edit: true,
                                    loading: false
                                })
                            } else {
                                // Gestion d'erreur si la review n'est pas trouvée
                                that.setData({
                                    loading: false
                                })
                                app.modalError('Review not found or access denied', true)
                            }
                        })
                    } else if (typeof options != 'undefined' && typeof options.id != 'undefined') {
                        reviewService.getReviewListing(Number(options.id), res => {
                            var s = <EventDef>{}
                            s.ref = res.data.obj
                            that.data.type = 'review'
                            wx.setStorageSync('dataPost', s)
                            that.setData({
                                s,
                                edit: false,
                                loading: false
                            })
                        })
                    }
                } else if (typeof options != 'undefined' && typeof options.id != 'undefined') {

                    app.callApi({
                        url: 'content/getEdit/?id=' + options.id,
                        success: (res: resGoexpatsApi) => {
                            if (res.data.success == true) {
                                var s = res.data.obj
                                that.setData({
                                    type: s.type,
                                    isNew: false,
                                })
                                wx.setStorageSync('dataPost', s)

                                if (that.data.type == 'classified') {
                                    var typeclass = ''
                                    classifiedService.getClassifiedType(types => {
                                        types.forEach((e: any) => {
                                            if (e.value == s.jr_typeclas) {
                                                typeclass = e.text
                                            }
                                        });
                                        that.setData({
                                            typeclass
                                        })
                                    })
                                } else if (typeof options != 'undefined' && (options.type == 'sell' || that.data.type == 'sell')) {
                                    that.getCategoryName(s.jr_categorysell)
                                    if (typeof s.charity != 'undefined' && typeof s.charity.percentage != 'undefined') {
                                        that.setData({
                                            minChartiry: s.charity.percentage
                                        })
                                    }
                                } else if (typeof options != 'undefined' && (options.type == 'place' || that.data.type == 'place')) {
                                    // if (typeof options.event_id != undefined) {
                                    //     s.event_id = options.event_id
                                    //     wx.setStorageSync('dataPost', s)
                                    // }
                                    placeService.getTags(tags => {
                                        var s = wx.getStorageSync('dataPost')

                                        that.setData({
                                            mainTags: tags
                                        })
                                        for (var i = 0; i < tags.length; i++) {
                                            if (s.tags.find((t: any) => t.value === tags[i].value)) {
                                                s.jr_businesstype = tags[i].value
                                                that.setData({
                                                    mainTagsPlace: tags[i].text,
                                                    subTags: tags[i].subTags,
                                                })
                                            }
                                        }
                                        s.jr_keywords = []
                                        for (var j = 0; j < that.data.subTags.length; j++) {
                                            if (s.tags.find((t: any) => t.value === that.data.subTags[j].value)) {
                                                that.data.subTags[j].checked = true
                                                s.jr_keywords.push(that.data.subTags[j].value)
                                            }
                                        }
                                        that.setData({
                                            subTags: that.data.subTags,
                                        })
                                        wx.setStorageSync('dataPost', s)
                                    })

                                    if (s.jr_status.includes('physical-store')) {
                                        var lat = (typeof s.jr_latitude === 'number' && !isNaN(s.jr_latitude)) ? s.jr_latitude : parseFloat(s.jr_latitude);
                                        var long = (typeof s.jr_longitude === 'number' && !isNaN(s.jr_longitude)) ? s.jr_longitude : parseFloat(s.jr_longitude);
                                        that.setData({
                                            physicalStore: true,
                                            showMap: true,
                                            map: {
                                                lat: lat,
                                                long: long,
                                                scale: 18
                                            }
                                        })
                                    }
                                    if (s.jr_status.includes('online-service-delivery')) {
                                        that.setData({
                                            delivery: true
                                        })
                                    }
                                    //} else if (typeof options != 'undefined' && (options.type == 'event' || that.data.type == 'event')) {
                                } else if (typeof options !== 'undefined' && (options.type === 'article' || that.data.type === 'article')) {
                                    articleService.getMainTags(tags => {
                                        tags.forEach((t: any, i: number) => {
                                            if (t.value === s.tag) {
                                                tags[i].checked = true;
                                            }
                                        });
                                        that.setData({
                                            tagsArticle: tags
                                        });
                                    });
                                }
                                that.setData({
                                    s,
                                    edit: true,
                                    loading: false
                                })
                            } else {
                                that.setData({
                                    loading: false
                                })
                                app.modalError(res.data.message, true)
                            }
                        }
                    })
                } else {
                    if (typeof user.location == 'undefined' || user.location.errMsg != 'getLocation:ok') {
                        lat = api.lat
                        long = api.long
                    } else {
                        lat = user.location.jr_latitude
                        long = user.location.jr_longitude
                    }

                    that.setData({
                        map: {
                            lat: (typeof lat === 'number' && !isNaN(lat)) ? lat : 39.9042,
                            long: (typeof long === 'number' && !isNaN(long)) ? long : 116.4074,
                            scale: 18
                        }
                    })

                    var s: EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef;
                    let fields = <Object>[]
                    switch (options.type) {
                        case 'place':
                            s = {} as PlaceDef;
                            that.setData({
                                displayModalForm: true
                            })
                            fields = [
                                {
                                    field: 'title',
                                    title: that.data.ln.ADDLISTING_TITLE,
                                    mandatory: true
                                },
                                {
                                    field: 'introtext',
                                    title: that.data.ln.ADDLISTING_DESCRIPTION,
                                    mandatory: true,
                                },
                                {
                                    field: 'photo',
                                    title: that.data.ln.ADDLISTING_PHOTO,
                                    mandatory: false,
                                },
                                {
                                    field: 'tags',
                                    title: that.data.ln.ADDLISTING_BULLE_TAGS,
                                    mandatory: false,
                                },
                                {
                                    field: 'location',
                                    title: that.data.ln.ADDLISTING_BULLE_LOCATION,
                                    mandatory: false,
                                }
                            ]
                            break;
                        case 'event':
                            s = {} as EventDef;
                            // Initialiser avec les valeurs par défaut
                            (s as EventDef).jr_multidayevent = 'single';
                            (s as EventDef).jr_eventday = '';
                            (s as EventDef).jr_timestart = '';
                            (s as EventDef).jr_timeend = '';
                            (s as EventDef).jr_day2 = '';
                            (s as EventDef).jr_day3 = '';
                            (s as EventDef).jr_repeatingdays = '';
                            
                            console.log('Event initialized with default values:', s);
                            
                            that.setData({
                                displayModalForm: true,
                                displayContent: true
                            });

                            fields = [
                                {
                                    field: 'title',
                                    title: that.data.ln.ADDLISTING_TITLE,
                                    mandatory: true
                                },
                                {
                                    field: 'introtext',
                                    title: that.data.ln.ADDLISTING_DESCRIPTION,
                                    mandatory: true,
                                },
                                {
                                    field: 'eventplace',
                                    title: that.data.ln.ADDLISTING_EVENT_LOCATION,
                                    mandatory: false,
                                },
                                {
                                    field: 'eventtype',
                                    title: that.data.ln.ADDLISTING_EVENT_TYPE,
                                    mandatory: false,
                                },
                                {
                                    field: 'dates',
                                    title: that.data.ln.ADDLISTING_EVENT_DATES,
                                    mandatory: false,
                                },
                                {
                                    field: 'photo',
                                    title: that.data.ln.ADDLISTING_PHOTO,
                                    mandatory: false,
                                },
                            ]
                            break;
                        case 'classified':
                            s = {} as ClassifiedDef;
                            that.setData({
                                displayModalForm: true
                            });

                            fields = [
                                {
                                    field: 'title',
                                    title: that.data.ln.ADDLISTING_TITLE,
                                    mandatory: true
                                },
                                {
                                    field: 'introtext',
                                    title: that.data.ln.ADDLISTING_DESCRIPTION,
                                    mandatory: true,
                                },
                                {
                                    field: 'photo',
                                    title: that.data.ln.ADDLISTING_PHOTO,
                                    mandatory: false,
                                },
                                {
                                    field: 'classifiedtype',
                                    title: that.data.ln.ADDLISTING_BULLE_CLASSIFIED_TYPE,
                                    mandatory: false,
                                }
                            ]
                            break;
                        case 'sell':
                            s = {} as ClassifiedDef;
                            that.setData({
                                displayModalForm: true
                            });

                            fields = [
                                {
                                    field: 'title',
                                    title: that.data.ln.ADDLISTING_TITLE,
                                    mandatory: true
                                },
                                {
                                    field: 'introtext',
                                    title: that.data.ln.ADDLISTING_DESCRIPTION,
                                    mandatory: true,
                                },
                                {
                                    field: 'photo',
                                    title: that.data.ln.ADDLISTING_PHOTO,
                                    mandatory: false,
                                },
                                {
                                    field: 'selltype',
                                    title: that.data.ln.ADDLISTING_BULLE_CLASSIFIED_TYPE,
                                    mandatory: false,
                                },
                                {
                                    field: 'price',
                                    title: that.data.ln.ADDLISTING_PRICE,
                                    mandatory: false,
                                }
                            ]
                            break;
                        case 'review':
                            s = {} as ReviewDef;
                            that.setData({
                                displayContent: true
                            });
                            break;
                        case 'article':
                            s = {} as ArticleDef;
                            that.setData({
                                displayModalForm: true
                            });
                            fields = [
                                {
                                    field: 'title',
                                    title: that.data.ln.ADDLISTING_TITLE,
                                    mandatory: true
                                },
                                {
                                    field: 'introtext',
                                    title: that.data.ln.ADDLISTING_DESCRIPTION,
                                    mandatory: true,
                                },
                                {
                                    field: 'photo',
                                    title: that.data.ln.ADDLISTING_PHOTO,
                                    mandatory: false,
                                },
                                {
                                    field: 'tags',
                                    title: that.data.ln.ADDLISTING_ARTICLE_MAIN_CATEGORIES,
                                    mandatory: true,
                                }
                            ]
                            break;
                        default:
                            s = {} as EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef;
                            break;
                    }
                    that.setData({
                        fields
                    })
                    if (typeof options != 'undefined' && typeof options.type != 'undefined') {
                        if (!user.isAdmin && !user.isCityManager) {
                            userService.getContent(user.uid, resC => {
                                that.setData({
                                    results: resC.entries.places
                                })
                            })
                        }
                        wx.setStorageSync('dataPost', s)
                    }

                    that.setData({
                        s,
                        edit: false,
                        loading: false
                    })
                    // Pas besoin de storage, on travaille maintenant uniquement avec this.data.s
                }
            } else {
                that.setData({
                    login: true,
                    loading: false
                })
            }

            that.setData({
                api: api.name
            })
        })

    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        // Récupérer les données depuis le storage quand on revient sur la page
        const storedData = wx.getStorageSync('dataPost');
        const storedMedias = wx.getStorageSync('medias') || [];
        
        if (storedData && Object.keys(storedData).length > 0) {
            this.setData({
                s: storedData
            });
        }
        
        if (storedMedias.length > 0) {
            this.setData({
                medias: storedMedias
            });
        }
        
        console.log('onShow - Recovered data:', storedData);
        console.log('onShow - Recovered medias:', storedMedias);
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() { },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {
        // user.login()
    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        var path = app.getPath()
        //log the share
        app.logShare(path, 0)

        return {
            path
        }
    },
    onShareTimeline() {
        var path = app.getPath()
        //log the share
        app.logShare(path, 1)

        return {
            path
        }
    },


    // Place modal methods
    showPlaceModal() {
        this.setData({
            showPlaceModal: true
        });
    },

    hidePlaceModal() {
        this.setData({
            showPlaceModal: false
        });
    },

    selectPlaceCategory(e: WechatMiniprogram.BaseEvent) {
        const category = e.currentTarget.dataset.category;
        let s = wx.getStorageSync('dataPost') || {};
        s.jr_businesstype = category;
        wx.setStorageSync('dataPost', s);

        this.setData({
            s: s,
            showPlaceModal: false
        });
    },

    // Event modal methods
    showEventModal() {
        this.setData({
            showEventModal: true
        });
    },

    hideEventModal() {
        this.setData({
            showEventModal: false
        });
    },

    selectEventCategory(e: WechatMiniprogram.BaseEvent) {
        const category = e.currentTarget.dataset.category;
        let s = wx.getStorageSync('dataPost') || {};
        s.jr_eventtype = category;
        wx.setStorageSync('dataPost', s);

        this.setData({
            s: s,
            showEventModal: false
        });
    },

    // Classified modal methods
    showClassifiedModal() {
        this.setData({
            showClassifiedModal: true
        });
    },

    hideClassifiedModal() {
        this.setData({
            showClassifiedModal: false
        });
    },

    selectClassifiedCategory(e: WechatMiniprogram.BaseEvent) {
        const category = e.currentTarget.dataset.category;
        let s = wx.getStorageSync('dataPost') || {};
        s.jr_typeclas = category;
        wx.setStorageSync('dataPost', s);

        this.setData({
            s: s,
            showClassifiedModal: false
        });
    },

    // Méthode utilitaire pour synchroniser les composants introtext
    syncIntrotextComponents() {
        const s = wx.getStorageSync('dataPost');
        const newContent = s.introtext || '';

        const modalComponent = this.selectComponent('#introtext-modal');
        const mainComponent = this.selectComponent('#introtext-main');

        if (modalComponent) {
            modalComponent.syncContent(newContent, false);
        }
        if (mainComponent) {
            mainComponent.syncContent(newContent, false);
        }
    },
    backStep() {
        this.setData({
            stepModal: this.data.stepModal - 1
        });
    },
    nextStep() {
        let that = this
        const currentField = this.data.fields[this.data.stepModal];
        const fieldValue = this.data.s[currentField.field];

        // Vérifier si le champ mandatory est rempli
        if (currentField.mandatory && (!fieldValue || fieldValue.toString().trim() === '')) {
            app.modalError("ADDLISTING_FIELD_REQUIRED");
            return;
        }

        // Simuler la sauvegarde
        this.setData({ saving: true });

       if (currentField.field === 'photo') {
            // Étape photos : les photos sont maintenant gérées par le composant photoField
            // Passer directement à l'étape suivante
            that.proceedToNextStep();
        } else {
            // Première étape : créer le listing de base
            let data = this.data.s
            data.type = this.data.type
            this.syncToStorage(); // Synchroniser avant sauvegarde
            that.proceedToNextStep();
            
            listingService.save(data, (obj) => {
                that.data.s.id = obj.id
                that.setData({
                    s: that.data.s
                })
            });
        }
        
        app.loading(false);
    },

    proceedToNextStep() {
        if (this.data.stepModal < this.data.fields.length - 1) {
            // Étape suivante
            setTimeout(() => {
                this.setData({
                    stepModal: this.data.stepModal + 1,
                    saving: false
                });

                // Si la prochaine étape est introtext, synchroniser les composants
                const nextField = this.data.fields[this.data.stepModal + 1];
                if (nextField && nextField.field === 'introtext') {
                    setTimeout(() => {
                        this.syncIntrotextComponents();
                    }, 100);
                }

                // Synchroniser les composants de la page principale après chaque étape
                this.syncMainPageComponents();
            }, 500);
        } else {
            // Fin de la modal - synchroniser les composants maintenant
            const newContent = this.data.s.introtext || '';

            // Synchroniser tous les composants maintenant que la modale se ferme
            const modalComponent = this.selectComponent('#introtext-modal');
            const mainComponent = this.selectComponent('#introtext-main');

            if (modalComponent) {
                modalComponent.syncContent(newContent, false);
            }
            if (mainComponent) {
                mainComponent.syncContent(newContent, false);
            }

            // Synchroniser tous les composants de la page principale
            this.syncMainPageComponents();

            setTimeout(() => {
                this.setData({
                    displayModalForm: false,
                    stepModal: 0,
                    saving: false
                });
            }, 500);
        }
    },

    // Synchroniser tous les composants de la page principale
    syncMainPageComponents() {
        
        // Forcer la mise à jour des données pour tous les composants
        this.setData({
            s: this.data.s,
            mainTags: this.data.mainTags,
            subTags: this.data.subTags,
            mainTagsPlace: this.data.mainTagsPlace,
            medias: this.data.medias,
            delivery: this.data.delivery,
            physicalStore: this.data.physicalStore,
            showMap: this.data.showMap,
            map: this.data.map
        });

        // Force une actualisation complète des composants en les "secouant"
        setTimeout(() => {
            // Déclencher un refresh en forçant un changement de propriété
            this.setData({
                refreshKey: Date.now() // Timestamp pour forcer le refresh
            });
        }, 50);
    },

    // Nouveaux handlers pour le composant photoField
    handlePhotoUploaded(e: any) {
        console.log('Photos uploadées depuis le composant:', e.detail);
        // Les photos sont automatiquement gérées par le composant
        // Optionnel: rafraîchir les médias depuis le serveur
    },

    handlePhotoDeleted(e: any) {
        console.log('Photo supprimée depuis le composant:', e.detail);
        // La photo a été supprimée du serveur par le composant
    }
})