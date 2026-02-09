import { userService } from '../../services/userService';
import * as listingService from '../../services/listingService';
import * as placeService from '../../services/placeService';
import * as classifiedService from '../../services/classifiedService';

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
        edit: false,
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
        s: {} as EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef,
        saving: false,
        showCalendar: false,
        showGetAddress: false,
        showMap: false,
        showPinModal: false,
        step: 0,
        subTags: Array<any>(),
        tagsArticle: Array<any>(),
        tagsArticleValue: '', // Pour synchroniser les composants article tags
        type: '',
        user: <User>{},
        delivery: false,
        physicalStore: false,
        keyboardHeight: 0
    },
    // Utilitaire pour synchroniser l'etat local seulement quand necessaire
    syncLocalState() {
        // Assurer que le type est inclus dans les donnees locales
        this.data.s.type = this.data.type;
    },
    formSubmit(e: WechatMiniprogram.FormSubmit) {
        const that = this
        // Synchroniser l'etat local avant validation
        this.syncLocalState()
        let s = this.data.s
        let type = that.data.type
        if ((typeof s.title == 'undefined' || s.title == '') && type != 'article') {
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
        } else if (type == 'place' && typeof s.location_store == 'undefined') {
            app.modalError("ADDLISTING_ADD_LOCATION")
        } else if (type == 'event' && typeof s.jr_eventday == 'undefined') {
            app.modalError("ADDLISTING_ADD_DATE")
        } else if (type == 'event' && (typeof s.jr_timestart == 'undefined' || s.jr_timestart == '')) {
            app.modalError("ADDLISTING_ADD_TIME")
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            app.modalError("ADDLISTING_ADD_SPEUDO")
        } else if (type == 'article' && typeof s.tag == 'undefined') {
            app.modalError("ADDLISTING_ADD_LISTING_ARTICLE_TAG")
        } else {

            //clean event information
            if (type == 'event') {
                if (this.data.s.jr_eventday) {
                    this.data.s.jr_eventday = this.data.s.jr_eventday.replace(/\//g, '-')
                }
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

                // Mettre a jour s avec les donnees modifiees
                s = this.data.s;
            }
            //ask type of content
            that.afterFirstStep(type)
            // Pas besoin de storage ici, on reste sur la même page
        }
    },
    onKeyboardHeightChange(e: any) {
        const heightFromApi = (e && typeof e.height === 'number') ? e.height : 0;
        const heightFromEvent = (e && e.detail && typeof e.detail.height === 'number') ? e.detail.height : 0;
        const height = heightFromApi || heightFromEvent || 0;
        this.setData({ keyboardHeight: height });
        console.log('[addListing] keyboardHeight', {
            height,
            type: this.data.type,
            stepModal: this.data.stepModal
        });
    },
    changeDesc(e: any) {
        if (e.detail && e.detail.field) {
            this.data.s[e.detail.field] = e.detail.value
        } else {
            this.data.s.introtext = e.detail.value
        }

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
    clickmediarea() {
        const that = this;

        let s: any = this.data.s || {};
        if (!s.type && this.data.type) {
            s.type = this.data.type;
        }

        if (!s || typeof s.id === 'undefined' || s.id === null || s.id === '') {
            // Save listing in background to obtain an id, without blocking UI
            listingService.save(s, (obj: any) => {
                if (obj && obj.id) {
                    s.id = obj.id;
                    that.data.s.id = obj.id;
                    that.setData({ s: that.data.s });
                } else {
                    console.warn('clickmediarea: save did not return id');
                }
            });
        } 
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
        let field: string
        let value: any

        if (e.detail && e.detail.field) {
            field = e.detail.field
            value = e.detail.value
        } else {
            field = e.currentTarget.dataset.field
            value = e.detail.value
        }

        if (!field) {
            return;
        }

        const nextValue = value == null ? '' : value;
        this.data.s[field] = nextValue
        this.setData({
            [`s.${field}`]: nextValue
        })
    },
    getCategoryName(val: string) {
        classifiedService.getCategories(categories => {
            for (let i = 0; i < categories.length; i++) {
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
        let s = this.data.s as any

        if (s.swap.activated) {
            classifiedService.getCategories(categories => {
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        }
    },
    onChangeSwap(e: WechatMiniprogram.SwitchChange) {
        let s = this.data.s as any

        if (typeof s.swap == 'undefined') {
            s.swap = {
                activated: e.detail.value,
                cids: []
            }
        }
        s.swap.activated = e.detail.value
        if (s.swap.activated) {
            classifiedService.getCategories(categories => {
                this.setData({
                    s,
                    categories,
                    displaySwap: s.swap.activated
                })
            })
        } else {
            this.setData({
                s,
                displaySwap: s.swap.activated
            })
        }
    },
    selectSwapCategory(e: WechatMiniprogram.CheckboxGroupChange) {
        let s = this.data.s as any
        let index = s.swap.cids.indexOf(e.detail.value)
        if (typeof s.swap.cids != 'object') {
            s.swap.cids = []
        }
        if (index == -1) {
            s.swap.cids.push(e.detail.value)
        } else {
            s.swap.cids.splice(index, 1)
        }
        this.setData({
            s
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
        const that = this
        app.loading()
        classifiedService.getClassifiedType(types => {
            let s = that.data.s as any

            if (typeof s.jr_typeclas != 'undefined' && s.jr_typeclas !== '') {
                for (let i = 0; i < types.length; i++) {
                    if (s.jr_typeclas === types[i].value) {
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
    classifiedRadioChange(e: any) {
        const that = this
        let s = that.data.s as any

        // Handle both RadioGroupChange and component change events
        let value = e.detail.value;
        if (e.detail.field === 'jr_typeclas') {
            // Component change event
            value = e.detail.value;
        }

        s.jr_typeclas = value;
        if (s.jr_typeclas == 'second-hand-sales') {
            that.data.type = 'sell'
        }

        let typeclass = ''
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
        let urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/terms-and-conditions',
        })

    },
    readmoreCharity(e: WechatMiniprogram.BaseEvent) {
        const url = e.currentTarget.dataset.url
        let urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/' + url,
        })
    },
    recommandCharity() {
        let urlApi = app.globalData.urlApi
        app.navigate2({
            url: '/pages/page/iframe?url=' + urlApi + '/introduce-charity',
        })
    },

    /**
     * PLACES
     */

    selectTag(e: WechatMiniprogram.BaseEvent) {
        let i = e.currentTarget.dataset.vindex
        const that = this
        if (typeof that.data.subTags[i].checked == 'undefined') {
            that.data.subTags[i].checked = true
        } else {
            that.data.subTags[i].checked = !that.data.subTags[i].checked
        }
        that.setData({
            subTags: that.data.subTags
        })

        let subtags = []
        for (let j = 0; j < that.data.subTags.length; j++) {
            if (typeof that.data.subTags[i].checked != 'undefined' && that.data.subTags[j].checked) {
                subtags.push(that.data.subTags[j].value)
            }
        }
        let s = that.data.s as any
        s.jr_keywords = subtags
        that.setData({
            s
        })
    },
    locationSwitch(e: WechatMiniprogram.SwitchChange) {
        const that = this
        let value = e.detail.value
        let key = e.currentTarget.dataset.location
        let s = that.data.s as any

        if (typeof s.location_store == 'undefined') {
            s.location_store = [key]
        } else {
            if (!value) {
                s.location_store.splice(s.location_store.indexOf(key), 1)
            } else {
                s.location_store.push(key)
            }
        }
        that.setData({
            s
        })

        if (key == 'physical-store') {
            userService.getUser(function (user) {
                if (typeof that.data.map == 'undefined' || typeof that.data.map.lat == 'undefined' || typeof that.data.map.long == 'undefined') {
                    let lat
                    let long
                    if (user.location.jr_latitude === 0 && user.location.jr_longitude === 0 || 1) {
                        const api = wx.getStorageSync('api')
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
        const that = this
        let s = that.data.s as any

        // Ensure map data is valid before proceeding
        if (!that.data.map || typeof that.data.map.lat === 'undefined' || typeof that.data.map.long === 'undefined') {
            console.warn('Map data is invalid, skipping mapChange operation');
            return;
        }

        let ctx = wx.createMapContext('map')
        if (e.type == 'end' && (that.data.showMap || that.data.showPinModal)) {
            ctx.getCenterLocation({
                success(loc) {
                    // Validate location data before using it
                    if (loc && typeof loc.latitude === 'number' && typeof loc.longitude === 'number') {
                        s.location = {
                            jr_latitude: loc.latitude,
                            jr_longitude: loc.longitude,
                        }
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
        const that = this
        let s = that.data.s as any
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
                                that.setData({
                                    s
                                })
                            }
                        },
                    })
                } else {
                    s.jr_localaddress = _r.address
                    s.jr_englishaddress = _r.pinyin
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
        }
    },

    // Gestionnaires pour les propriétés du composant main-tags-field
    handleMainTagsChange_new(e: any) {
        const data = e.detail;
        if (data && data.value) {
            this.setData({
                mainTags: data.value
            });
        }
    },

    handleSubTagsChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            this.setData({
                subTags: data.value
            });
        }
    },

    handleDisplayValueChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'string' && data.value !== this.data.mainTagsPlace) {
            this.setData({
                mainTagsPlace: data.value
            });
        }
    },

    handleShowModalChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.displayMainTags) {
            this.setData({
                displayMainTags: data.value
            });
        }
    },

    handleLocationChange(e: any) {
        const data = e.detail;

        if (data && data.value) {
            Object.assign(this.data.s, data.value);

            if (data.value.location &&
                typeof data.value.location.jr_latitude === 'number' &&
                typeof data.value.location.jr_longitude === 'number') {

                this.data.s.jr_latitude = data.value.location.jr_latitude;
                this.data.s.jr_longitude = data.value.location.jr_longitude;

                this.setData({
                    map: {
                        lat: this.data.s.jr_latitude,
                        long: this.data.s.jr_longitude,
                        scale: 18
                    }
                });
            }

            this.setData({ s: this.data.s });
            this.syncLocalState();
        }
    },

    // Gestionnaire pour les changements de propriétés map depuis le composant location-field
    handleMapChange(e: any) {
        const data = e.detail;
        if (data && data.value && JSON.stringify(data.value) !== JSON.stringify(this.data.map)) {
            this.setData({
                map: data.value
            });
        }
    },

    // Gestionnaire pour l'affichage/masquage de la carte
    handleShowMapChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.showMap) {
            this.setData({
                showMap: data.value
            });
        }
    },

    // Gestionnaire pour les changements de delivery
    handleDeliveryChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.delivery) {
            this.setData({
                delivery: data.value
            });
        }
    },

    // Gestionnaire pour les changements de physical store
    handlePhysicalStoreChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value === 'boolean' && data.value !== this.data.physicalStore) {
            this.setData({
                physicalStore: data.value
            });
        }
    },

    handleMediaChange(e: any) {
        const data = e.detail;
        if (data && data.value) {
            this.setData({
                medias: data.value
            });
        }
    },

    // Article-specific handlers
    handleArticleTagsChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            this.data.s.tag = data.value == null ? '' : data.value;
            this.setData({
                s: this.data.s
            });
            this.syncLocalState();
            this.syncArticleTagsValue();
        }
    },

    // Méthode utilitaire pour synchroniser tagsArticleValue
    syncArticleTagsValue() {
        if (this.data.s && this.data.s.tag) {
            const updatedTagsArticle = this.data.tagsArticle.map((tag: any) => ({
                ...tag,
                checked: tag.value === this.data.s.tag
            }));

            this.setData({
                tagsArticleValue: this.data.s.tag,
                tagsArticle: updatedTagsArticle
            });
        } else {
            const updatedTagsArticle = this.data.tagsArticle.map((tag: any) => ({
                ...tag,
                checked: false
            }));

            this.setData({
                tagsArticleValue: '',
                tagsArticle: updatedTagsArticle
            });
        }
    },

    // Charger les tags d'article depuis l'API
    loadArticleTags() {
        const articleService = require('../../services/articleService');
        articleService.getMainTags((tags: any) => {
            const adaptedTags = tags.map((tag: any) => {
                return {
                    text: tag.text,
                    value: tag.tag || tag.value || tag.id,
                    checked: false
                };
            });

            this.setData({
                tagsArticle: adaptedTags
            });

            this.syncArticleTagsValue();
        });
    },

    handleReferenceChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            (this.data.s as ArticleDef).reference = data.value;
            this.syncLocalState();
        }
    },

    handleReadmoreChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            (this.data.s as ArticleDef).jr_wechatad = data.value;
            this.syncLocalState();
        }
    },

    handleGetReference(e: any) {
        this.getReference();
    },

    // Event-specific handlers
    handleEventPlaceChange(e: any) {
        const data = e.detail;

        if (data && typeof data.value !== 'undefined') {
            (this.data.s as EventDef).ref = data.value;

            if (data.value && data.value.id) {
                (this.data.s as EventDef).jr_eventlocation = data.value.id;
            }

            if (data.value && data.value.location) {
                const location = data.value.location;

                if (typeof location.jr_latitude === 'number' && typeof location.jr_longitude === 'number') {
                    if (!(this.data.s as EventDef).location) {
                        (this.data.s as EventDef).location = {} as LocationDef;
                    }
                    (this.data.s as EventDef).location.jr_latitude = location.jr_latitude;
                    (this.data.s as EventDef).location.jr_longitude = location.jr_longitude;

                    (this.data.s as EventDef).jr_latitude = location.jr_latitude;
                    (this.data.s as EventDef).jr_longitude = location.jr_longitude;

                    this.setData({
                        map: {
                            lat: location.jr_latitude,
                            long: location.jr_longitude,
                            scale: 18
                        }
                    });
                }

                if (location.jr_localaddress) {
                    (this.data.s as EventDef).jr_localaddress = location.jr_localaddress;
                }
                if (location.jr_englishaddress) {
                    (this.data.s as EventDef).jr_englishaddress = location.jr_englishaddress;
                }

                if (location.name) {
                    (this.data.s as EventDef).location.name = location.name;
                }
                if (location.id) {
                    (this.data.s as EventDef).location.id = location.id;
                }
            }

            this.setData({ s: this.data.s });
            this.syncLocalState();
        }
    },

    handleEventTypeChange(e: any) {
        const data = e.detail;
        if (data && typeof data.value !== 'undefined') {
            (this.data.s as EventDef).jr_multidayevent = data.value;
            this.setData({ s: this.data.s });
            this.syncLocalState();
        }
    },

    handleDateChange(e: any) {
        const data = e.detail;
        if (data && data.field && typeof data.value !== 'undefined') {

            if (data.field === 'dateFields') {
                // Traitement spécial pour les champs de date multiples
                const dateValues = data.value;
                Object.keys(dateValues).forEach(key => {
                    if (dateValues[key] !== '') {
                        this.data.s[key] = dateValues[key];
                    }
                });
            } else {
                // Traitement normal pour un champ individuel
                this.data.s[data.field] = data.value;
            }

            this.setData({ s: this.data.s });
            this.syncLocalState();
        }
    },

    //EVENT
    onConfirmCalendar(e: any) {
        const that = this
        let date = e.detail
        let s = that.data.s as EventDef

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
                    let dates: string[] = []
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
                    let dates: string[] = []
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
    },
    openCalendar() {
        const that = this
        let defaultDate: Array<number> | number;
        let s = that.data.s as EventDef
        app.loading()
        if (s.jr_eventday) {
            defaultDate = []
            let d1 = new Date(s.jr_eventday.replace(/\-/g, '/'))

            if (s.jr_multidayevent == 'single') {
                defaultDate = [d1.getTime()]
            } else if (s.jr_multidayevent == 'multiple') {
                defaultDate.push(d1.getTime())
                if (s.jr_day2) {
                    let d2 = new Date(s.jr_day2.replace(/\-/g, '/'))
                    defaultDate.push(d2.getTime())
                }
                if (s.jr_day3) {
                    let d3 = new Date(s.jr_day3.replace(/\-/g, '/'))
                    defaultDate.push(d3.getTime())
                }
            } else if (s.jr_multidayevent == 'range') {
                defaultDate.push(d1.getTime())
                if (s.jr_repeatingdays) {
                    let d4 = new Date(s.jr_repeatingdays.replace(/\-/g, '/'))
                    defaultDate.push(d4.getTime())
                } else {
                    let d4 = new Date()
                    defaultDate.push(d4.getTime())
                }
            }
        } else {
            let d = new Date()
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

    showContent() {
        this.setData({
            displayContent: true
        })
    },
    createPlace() {
        wx.setStorageSync('addPlace', true)
        this.onClose()
    },
    editWechatAd(e: WechatMiniprogram.Input) {
        let s = this.data.s as ArticleDef
        s.jr_wechatad = e.detail.value
        this.setData({
            s
        })
    },
    getWechatAd() {
        const that = this
        let s: ArticleDef = that.data.s as ArticleDef;
        listingService.getReference((that.data.s as ArticleDef).jr_wechatad, (data: any) => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image as never]

            if (!s.medias) {
                s.medias = [];
            }
            s.medias[0] = data.image

            that.data.s.title = s.title
            that.data.s.introtext = s.introtext
            that.data.s.medias = s.medias

            that.setData({
                s: that.data.s,
                medias: [data.image as never]
            })
        })
    },
    //get the reference for an article
    editReference(e: any) {
        let s = this.data.s as ArticleDef
        s.reference = e.detail.value
        this.setData({
            s
        })
    },
    getReference() {
        const that = this
        let s = that.data.s as ArticleDef

        listingService.getReference((that.data.s as ArticleDef).reference, (data: any) => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image as never]

            if (!s.medias) {
                s.medias = [];
            }
            s.medias[0] = data.image

            that.data.s.title = s.title
            that.data.s.introtext = s.introtext
            that.data.s.medias = s.medias

            that.setData({
                s: that.data.s,
                medias: [data.image as never]
            })
        })
    },
    tagsArtcileRadioChange(e: WechatMiniprogram.RadioGroupChange) {
        let s = this.data.s as ArticleDef
        s.tag = e.detail.value
        this.setData({
            s
        })
    },
    pin() {
        const that = this
        that.onClose()
        let s = that.data.s as any
        // s.ref = {
        //     id: null,
        //     title: that.data.s.jr_localaddress
        // }
        s.jr_eventlocation = 0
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
                    let lat
                    let long
                    if (typeof user.location == 'undefined' || user.location.errMsg != 'getLocation:ok') {
                        const api = wx.getStorageSync('api')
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
        const that = this
        const api = wx.getStorageSync('api')
        app.onLoad()

        userService.getUser(function (user) {
            let lat
            let long
            that.setData({
                type: options.type || '', // Allow empty type for category selection
                user: user
            })

            if (user.account == 'registered') {
                if (typeof options != 'undefined' && typeof options.id != 'undefined') {

                    // Request the type-specific endpoint (places/{id}, events/{id}, etc.)
                    // If type is provided in options, use it; otherwise we need to query API to determine type
                    const typeMap: Record<string, string> = {
                        place: 'places',
                        event: 'events',
                        classified: 'classifieds',
                        sell: 'classifieds',
                        article: 'articles'
                    }

                    // Build URL based on provided type
                    let url = ''
                    if (typeof options.type !== 'undefined' && options.type && typeMap[options.type]) {
                        // Type explicitly provided - use it
                        url = typeMap[options.type] + '/' + options.id
                    } else {
                        // Type not provided - try each endpoint to find which one has this ID
                        // Start with places since it's most common
                        url = 'places/' + options.id
                    }

                    app.callApi({
                        url: url,
                        success: (res: resGoexpatsApi) => {
                            if (res.data.success == true) {
                                let s = res.data.obj
                                if (!s.id && options.id) s.id = Number(options.id)

                                // Set type from response or from options
                                let detectedType = s.type || s.listing_type
                                if (typeof detectedType === 'undefined' && typeof options.type !== 'undefined') {
                                    detectedType = options.type
                                }

                                that.setData({
                                    type: detectedType,
                                    isNew: false,
                                })

                                if (that.data.type == 'classified') {
                                    let typeclass = ''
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
                                        let s = that.data.s as any

                                        that.setData({
                                            mainTags: tags
                                        })
                                        for (let i = 0; i < tags.length; i++) {
                                            if (Array.isArray(s.tags) && s.tags.find((t: any) => t.value === tags[i].value)) {
                                                s.jr_businesstype = tags[i].value
                                                that.setData({
                                                    mainTagsPlace: tags[i].text,
                                                    subTags: tags[i].subTags,
                                                })
                                            }
                                        }
                                        s.jr_keywords = []
                                        for (let j = 0; j < that.data.subTags.length; j++) {
                                            if (Array.isArray(s.tags) && s.tags.find((t: any) => t.value === that.data.subTags[j].value)) {
                                                that.data.subTags[j].checked = true
                                                s.jr_keywords.push(that.data.subTags[j].value)
                                            }
                                        }
                                        that.setData({
                                            subTags: that.data.subTags,
                                        })
                                    })

                                    if (s.location_store && typeof s.location_store.includes === 'function' && s.location_store.includes('physical-store')) {
                                        let lat = (typeof s.jr_latitude === 'number' && !isNaN(s.jr_latitude)) ? s.jr_latitude : parseFloat(s.jr_latitude);
                                        let long = (typeof s.jr_longitude === 'number' && !isNaN(s.jr_longitude)) ? s.jr_longitude : parseFloat(s.jr_longitude);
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
                                    if (s.location_store && typeof s.location_store.includes === 'function' && s.location_store.includes('online-service-delivery')) {
                                        that.setData({
                                            delivery: true
                                        })
                                    }
                                    //} else if (typeof options != 'undefined' && (options.type == 'event' || that.data.type == 'event')) {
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

                    let s: EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef;
                    switch (options.type) {
                        case 'place':
                            s = {} as PlaceDef;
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

                            that.setData({
                                displayContent: true
                            });
                            break;
                        case 'classified':
                            s = {} as ClassifiedDef;
                            break;
                        case 'sell':
                            s = {} as ClassifiedDef;
                            break;
                        case 'review':
                            s = {} as ReviewDef;
                            that.setData({
                                displayContent: true
                            });
                            break;
                        case 'article':
                            s = {} as ArticleDef;
                            // Charger les tags d'article
                            that.loadArticleTags();
                            break;
                        default:
                            s = {} as EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef;
                            break;
                    }
                    if (typeof options != 'undefined' && typeof options.type != 'undefined') {
                        if (!user.isAdmin && !user.isCityManager) {
                            userService.getContent(user.uid, resC => {
                                that.setData({
                                    results: resC.entries.places
                                })
                            })
                        }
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
        // Ensure keyboard height updates are captured while this page is visible.
        if (!(this as any)._keyboardHandler) {
            // @ts-ignore
            (this as any)._keyboardHandler = (res: any) => this.onKeyboardHeightChange(res);
            // @ts-ignore
            wx.onKeyboardHeightChange((this as any)._keyboardHandler);
        }

        const storedData = this.data.s;
        const storedMedias = this.data.medias || [];

        if (storedData && Object.keys(storedData).length > 0) {
            this.setData({
                s: storedData
            });
            // Synchroniser les composants article tags
            this.syncArticleTagsValue();

            // Si les données contiennent une localisation physique, activer la carte et positionner le pin
            try {
                // location_store peut être un tableau ou une chaîne (ex: '*physical-store*'), gérer les deux cas
                let hasPhysical = false;
                if (storedData && typeof storedData.location_store !== 'undefined') {
                    if (Array.isArray(storedData.location_store)) {
                        hasPhysical = storedData.location_store.indexOf('physical-store') !== -1;
                    } else if (typeof storedData.location_store === 'string') {
                        hasPhysical = storedData.location_store.indexOf('physical-store') !== -1;
                    }
                }

                let lat: any = undefined;
                let long: any = undefined;

                if (storedData.location && (typeof storedData.location.jr_latitude !== 'undefined' || typeof storedData.location.jr_longitude !== 'undefined')) {
                    lat = parseFloat(storedData.location.jr_latitude);
                    long = parseFloat(storedData.location.jr_longitude);
                } else if (typeof storedData.jr_latitude !== 'undefined' || typeof storedData.jr_longitude !== 'undefined') {
                    lat = parseFloat(storedData.jr_latitude);
                    long = parseFloat(storedData.jr_longitude);
                }

                if (hasPhysical) {
                    const newState: any = { physicalStore: true, showMap: true };
                    if (!isNaN(lat) && !isNaN(long)) {
                        newState.map = { lat: lat, long: long, scale: 18 };
                    }
                    this.setData(newState);

                    const s = this.data.s as any;
                    if ((!s.location || typeof s.location.jr_latitude === 'undefined') && !isNaN(lat) && !isNaN(long)) {
                        s.location = { jr_latitude: lat, jr_longitude: long };
                        this.setData({ s });
                    }
                }
            } catch (err) {
                console.warn('Error while initializing map on show', err);
            }
        }

        if (storedMedias.length > 0) {
            this.setData({
                medias: storedMedias
            });
        }
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {
        try {
            // @ts-ignore
            if ((this as any)._keyboardHandler) {
                // @ts-ignore
                wx.offKeyboardHeightChange((this as any)._keyboardHandler);
                // @ts-ignore
                (this as any)._keyboardHandler = null;
            }
        } catch (e) {
            // noop
        }
    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {
        try {
            // @ts-ignore
            if ((this as any)._keyboardHandler) {
                // @ts-ignore
                wx.offKeyboardHeightChange((this as any)._keyboardHandler);
                // @ts-ignore
                (this as any)._keyboardHandler = null;
            }
        } catch (e) {
            // noop
        }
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
        const path = app.getPath()
        //log the share
        app.logShare(path, 0)

        return {
            path
        }
    },
    onShareTimeline() {
        const path = app.getPath()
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
        let s = this.data.s as any;
        s.jr_businesstype = category;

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
        let s = this.data.s as any;
        s.jr_eventtype = category;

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
        let s = this.data.s as any;
        s.jr_typeclas = category;

        this.setData({
            s: s,
            showClassifiedModal: false
        });
    },

    backStep() {
        this.setData({
            stepModal: this.data.stepModal - 1
        });
    },
    nextStep() {
        let that = this

        // Première étape : créer le listing de base
        let data = Object.assign({}, this.data.s, { type: this.data.type });
        // Ensure backend expects 'name' field (backend maps 'name' -> listing_detail.jr_name)
        if (!data.name && data.jr_name) {
            data.name = data.jr_name;
        }
        this.setData({ s: data });
        that.proceedToNextStep();

        listingService.save(data, (obj) => {
            that.data.s.id = obj.id
            that.setData({
                s: that.data.s
            })
            if (that.data.step == 2) {
                //redirect to marketing page
                wx.redirectTo({
                    url: '/subpackage_admin/marketing/marketing?listingId=' + that.data.s.id + '&type=' + that.data.type
                })
            } else {
                that.setData({
                    step: that.data.step + 1
                })
            }
        });

        app.loading(false);
    },

    proceedToNextStep() {
        setTimeout(() => {
            this.setData({
                stepModal: 0,
                saving: false
            });
        }, 500);
    },

    // Initialize editor context when editor is ready
    onEditorReady() {
        const that = this;
        this.createSelectorQuery().select('#editor').context(function (res) {
            if (res && res.context) {
                that.editorCtx = res.context;
            }
        }).exec();
    },
})
