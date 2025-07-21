import { userService } from '../../services/userService';
import { mediaService } from '../../services/mediaService';
import * as listingService from '../../services/listingService';

const app = getApp<IAppOption>()
const l = require('../../services/languageService.js')

Page({
    editorCtx: <any>{},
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
        displayModalForm: false,
        edit: false,
        fields: Array<Object>,
        forceCharity: false,
        hasMovedMap: false,
        image: '',
        items: null,
        ln: {},
        loading: true,
        mainTags: Array<any>(),
        map: { lat: 39.9042, long: 116.4074, scale: 18 }, // Default to Beijing coordinates to avoid 0,0
        medias: [],
        minChartiry: 20,
        s: {} as EventDef | PlaceDef | ClassifiedDef | ReviewDef | ArticleDef,
        saving: false,
        showCalendar: false,
        showGetAddress: false,
        showMap: false,
        showPinModal: false,
        stepModal: 0,
        subTags: Array<any>(),
        type: '',
        user: <User>{}
    },
    formSubmit(e: WechatMiniprogram.FormSubmit) {
        var that = this
        var s = wx.getStorageSync('dataPost')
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
                var s = wx.getStorageSync('dataPost')
                reviewService.postReview(s, (id) => {
                    wx.reLaunch({
                        url: '/subpackage_admin/addListing/marketing?type=review&id=' + id
                    })
                })
            } else {
                if (type == 'event') {
                    s.jr_eventday = s.jr_eventday.replace(/\//g, '-')
                    switch (s.jr_multidayevent) {
                        case 'no':
                            s.jr_day2 = ''
                            s.jr_timestart2 = ''
                            s.jr_timeend2 = ''
                            s.jr_day3 = ''
                            s.jr_timestart3 = ''
                            s.jr_timeend3 = ''
                            s.jr_repeatingdays = ''
                            break;
                        case 'yes':
                            s.jr_day2 = s.jr_day2.replace(/\//g, '-')
                            s.jr_day3 = s.jr_day3.replace(/\//g, '-')
                            s.jr_repeatingdays = ''
                            break;
                        case 'repeat':
                            s.jr_day2 = ''
                            s.jr_timestart2 = ''
                            s.jr_timeend2 = ''
                            s.jr_day3 = ''
                            s.jr_timestart3 = ''
                            s.jr_timeend3 = ''
                            s.jr_repeatingdays = s.jr_repeatingdays.replace(/\//g, '-')
                            break;
                        default:
                            break;
                    }
                }
                //ask type of content
                var s = wx.getStorageSync('dataPost')
                that.afterFirstStep(type)
                wx.setStorageSync('dataPost', s)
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
    editor(e: WechatMiniprogram.SwitchChange) {
        var that = this
        var v = e.detail.value
        that.setData({
            basicEditor: !v
        })
    },
    changeDesc(e: any) {
        var s = wx.getStorageSync('dataPost')
        
        // Support pour les événements des composants personnalisés
        if (e.detail && e.detail.field) {
            s[e.detail.field] = e.detail.value
        } else {
            // Support pour les événements WeChat standards
            s.introtext = e.detail.value
        }
        
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeDescHTML(e: WechatMiniprogram.EditorInput) {
        var s = wx.getStorageSync('dataPost')
        s.introtext = e.detail.html
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeAnonymous(e: WechatMiniprogram.Input) {
        var s = wx.getStorageSync('dataPost')
        s.alias = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    isAnonymous(e: WechatMiniprogram.SwitchChange) {
        var s = wx.getStorageSync('dataPost')
        s.anonymous = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },

    //add picture to the librairie
    addMedia() {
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
        let s = wx.getStorageSync('dataPost')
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

        s[field] = value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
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
        var s = wx.getStorageSync('dataPost')
        s.jr_categorysell = e.currentTarget.dataset.val
        this.getCategoryName(e.currentTarget.dataset.val)
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
            displayCategories: false,
        })
    },
    onCharity() {
        var s = wx.getStorageSync('dataPost')

        if (typeof s.charity != 'undefined' && typeof s.charity.activated && 'undefined' && s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof s.charity == 'undefined' || typeof s.charity.cid == 'undefined') {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        }
    },
    onChangeCharity(e: WechatMiniprogram.SwitchChange) {
        var s = wx.getStorageSync('dataPost')

        if (typeof s.charity == 'undefined') {
            s.charity = {
                activated: e.detail.value,
                percentage: 50,
                cid: 0
            }
        }
        if (typeof s.charity.csid == 'undefined') {
            s.charity.activated = e.detail.value
        }
        if (s.charity.activated) {
            classifiedService.getCharities(charities => {
                if (typeof s.charity == 'undefined' || typeof s.charity.cid == 'undefined' || s.charity.cid == 0) {
                    s.charity.cid = charities[0].id
                }
                wx.setStorageSync('dataPost', s)
                this.setData({
                    s,
                    charities,
                    displayCharity: s.charity.activated
                })
            })
        } else {
            wx.setStorageSync('dataPost', s)
            this.setData({
                s,
                displayCharity: s.charity.activated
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
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    selectCharity(e: WechatMiniprogram.RadioGroupChange) {
        var s = wx.getStorageSync('dataPost')
        s.charity.cid = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    charityPercentage(e: any) {
        var s = wx.getStorageSync('dataPost')
        s.charity.percentage = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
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
    //checkbox of the place type
    checkboxChangeMainTag(e: WechatMiniprogram.CheckboxGroupChange) {
        var that = this

        for (var i = 0; i < that.data.mainTags.length; i++) {
            if (e.detail.value == that.data.mainTags[i].value) {
                that.setData({
                    mainTagsPlace: that.data.mainTags[i].text,
                    subTags: that.data.mainTags[i].subTags,
                })
            }
        }

        var s = wx.getStorageSync('dataPost')
        s.jr_businesstype = e.detail.value;
        s.jr_keywords = [];
        wx.setStorageSync('dataPost', s)
        that.setData({
            s,
            displayMainTags: false
        })
    },
    showMainTagPlace() {
        var that = this
        placeService.getTags((tags: any) => {
            that.setData({
                mainTags: tags,
                displayMainTags: true
            })
        })
    },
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
    //EVENT
    changeDayEventType(e: WechatMiniprogram.RadioGroupChange) {
        var value = e.detail.value
        var s = wx.getStorageSync('dataPost')
        s.jr_multidayevent = value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
        this.openCalendar()
    },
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
                if (date.lenth < 2) {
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
                defaultDate = d.getTime()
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

    ////////EDITOR
    onEditorReady() {
        const that = this
        wx.createSelectorQuery().select('#editor').context(function (res) {
            that.editorCtx = res.context
            if (typeof that.data.s != 'undefined') {
                that.editorCtx.setContents({
                    html: that.data.s.introtext
                })
            }
        }).exec()
    },

    undo() {
        this.editorCtx.undo()
    },
    redo() {
        this.editorCtx.redo()
    },

    format(e: WechatMiniprogram.BaseEvent) {
        let {
            name,
            value
        } = e.target.dataset
        if (!name) return
        this.editorCtx.format(name, value)
    },
    onStatusChange(e: any) {
        const formats = e.detail
        this.setData({
            formats
        })
    },
    insertDivider() {
        this.editorCtx.insertDivider({})
    },
    clear() {
        this.editorCtx.clear({})
    },
    removeFormat() {
        this.editorCtx.removeFormat()
    },
    insertDate() {
        const date = new Date()
        const formatDate = `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
        this.editorCtx.insertText({
            text: formatDate
        })
    },
    insertImage() {
        const that = this
        app.globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 1,
            mediaType: ['image'],
            success(images: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
                app.globalData.isChoosingImage = false
                var s = wx.getStorageSync('dataPost')

                var lid = 0
                var rid = 0
                var type = 'listing'
                if (s.id > 0) {
                    lid = s.id
                }
                mediaService.addMediaTmp(lid, rid, type, images.tempFiles[0].tempFilePath, 'photo', (r) => {
                    app.loading(false)
                    that.editorCtx.insertImage({
                        src: r.url,
                    })
                })
            }
        })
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
    searchPlace(e: WechatMiniprogram.Input) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places']
            that.setData({
                results: r,
                query: e.detail.value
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
                    that.setData({
                        isReview: options.review,
                    })
                    if (typeof options != 'undefined' && typeof options.rid != 'undefined') {
                        reviewService.getReview(Number(options.rid), (res) => {
                            var s = res.data.obj
                            s.rid = options.rid
                            wx.setStorageSync('dataPost', s)
                            that.setData({
                                s,
                                edit: true,
                                loading: false
                            })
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
                                    type: s.type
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
                                        var lat = (typeof s.jr_latitude === 'number' && !isNaN(s.jr_latitude)) ? s.jr_latitude : 39.9042;
                                        var long = (typeof s.jr_longitude === 'number' && !isNaN(s.jr_longitude)) ? s.jr_longitude : 116.4074;
                                        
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
                            // if (typeof options.event_id != undefined) {
                            //     s.event_id = Number(options.event_id)
                            //     wx.setStorageSync('dataPost', s)
                            // }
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
                                }
                            ]
                            break;
                        case 'event':
                            s = {} as EventDef;
                            if ((s as EventDef).jr_multidayevent !== undefined) {
                                (s as EventDef).jr_multidayevent = 'single';
                            }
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
                                }
                            ]
                            // if ((s as EventDef).location && (typeof (s as EventDef).location.jr_latitude != 'undefined' || typeof (s as EventDef).location.jr_longitude != 'undefined')) {
                            //     placeService.getAddressFromGeo(s.location, r => {
                            //         s.jr_localaddress = r.address
                            //         s.jr_englishaddress = r.pinyin
                            //         wx.setStorageSync('dataPost', s)
                            //         that.setData({
                            //             s
                            //         })
                            //     })
                            // }
                            break;
                        case 'review':
                            s = {} as ReviewDef;
                            that.setData({
                                displayContent: true
                            });
                        default:
                            // console.log(options.type);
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



                    wx.setStorageSync('dataPost', s)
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

    nextStep() {
        const currentField = this.data.fields[this.data.stepModal];
        const fieldValue = this.data.s[currentField.field];
        
        // Vérifier si le champ mandatory est rempli
        if (currentField.mandatory && (!fieldValue || fieldValue.toString().trim() === '')) {
            app.modalError("ADDLISTING_FIELD_REQUIRED");
            return;
        }

        // Simuler la sauvegarde
        this.setData({ saving: true });
        
        //save the listing
        let data = this.data.s
        data.type = this.data.type
        listingService.save(data);

        // Passer à l'étape suivante ou fermer la modal
        if (this.data.stepModal < this.data.fields.length - 1) {
            // Étape suivante
            setTimeout(() => {
                this.setData({
                    stepModal: this.data.stepModal + 1,
                    saving: false
                });
            }, 500);
        } else {
            // Fin de la modal
            setTimeout(() => {
                this.setData({
                    displayModalForm: false,
                    stepModal: 0,
                    saving: false
                });
            }, 500);
        }
    }
})