var userService = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var placeService = require('../../services/placeService.js')
var reviewService = require('../../services/reviewService.js')
var listingService = require('../../services/listingService.js')
var articleService = require('../../services/articleService.js')
var l = require("../../services/languageService.js")
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        basicEditor: false,
        user: {},
        medias: [],
        dataPost: {},
        action: 'main',
        items: null,
        displayjr_businesstype: false,
        loading: true,
        minChartiry: 20,
        showCalendar: false,
        forceCharity: false,
        api: '',
        showPinModal: false,
        ln: {
            title: "ADDLISTING_TITLE",
            content: "ADDLISTING_CONTENT",
            speudo: "ADDLISTING_SPEUDO",
            mainTags: "ADDLISTING_MAIN_TAGS",
            cnAddress: "ADDLISTING_CHINESE_ADDRESS",
            date: "ADDLISTING_DATE",
            dateEnd: "ADDLISTING_DATE_END",
            dateEvent2: "ADDLISTING_DATE_EVENT_2",
            dateEvent3: "ADDLISTING_DATE_EVENT_3",
            selectType: "ADDLISTING_SELECT_TYPE",
            price: "ADDLISTING_PRICE",
            selectCategory: "ADDLISTING_SELECT_CATEGORY",
            alias: "ADDLISTING_ALIAS",
            environmement: "ADDLISTING_RATING_ENVIRONMENT",
            quality: "ADDLISTING_RATING_QUALITY",
            priceRating: "ADDLISTING_RATING_PRICE",
            service: "ADDLISTING_RATING_SERVICE",
            expatready: "ADDLISTING_RATING_EXPATREADY",
            rating: "ADDLISTING_RATING",
            average_price: "ADDLISTING_AVERAGE_PRICE"
        }
    },
    formSubmit: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        if ((typeof s.title == 'undefined' || s.title == '') && s.type != 'review') {
            app.modalError("ADDLISTING_ADD_TITLE")
        } else if (s.type == 'classified' && (typeof s.jr_typeclas == 'undefined' || s.jr_typeclas == '')) {
            app.modalError("ADDLISTING_ADD_CLASSIFIED_TYPE")
        } else if (s.type == 'sell' && e.detail.value.alias == '') {
            app.modalError("ADDLISTING_ADD_SPEUDO")
        } else if (s.type == 'sell' && (typeof s.jr_categorysell == 'undefined' || s.jr_categorysell == '')) {
            app.modalError("ADDLISTING_ADD_CATEGORY")
        } else if (s.type == 'sell' && typeof s.charity != 'undefined' && s.charity.activated && (typeof s.jr_classifiedprice == 'undefined' || s.jr_classifiedprice == '')) {
            app.modalError("ADDLISTING_ADD_PRICE")
        } else if (s.type == 'sell' && that.data.medias.length == 0 && !that.data.edit) {
            app.modalError("ADDLISTING_ADD_IMAGE")
        } else if (s.type == 'place' && typeof s.jr_businesstype == 'undefined') {
            app.modalError("ADDLISTING_ADD_MAIN_TAG")
        } else if (s.type == 'place' && typeof s.jr_status == 'undefined') {
            app.modalError("ADDLISTING_ADD_LOCATION")
        } else if (s.type == 'event' && typeof s.jr_eventday == 'undefined') {
            app.modalError("ADDLISTING_ADD_DATE")
        } else if (s.type == 'event' && (typeof s.jr_timestart == 'undefined' || s.jr_timestart == '')) {
            app.modalError("ADDLISTING_ADD_TIME")
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            app.modalError("ADDLISTING_ADD_SPEUDO")
        } else if (s.type == 'review' && (typeof s.introtext == 'undefined' || s.introtext == '')) {
            app.modalError("ADDLISTING_ADD_COMMENT")
        } else if (s.type == 'review' && typeof s.ref == 'undefined') {
            app.modalError("ADDLISTING_ADD_LISTING_REVIEW_REF")
        } else if (s.type == 'article' && typeof s.tag == 'undefined') {
            app.modalError("ADDLISTING_ADD_LISTING_ARTICLE_TAG")
        } else {

            //clean event information
            if (s.type == 'review') {
                var s = wx.getStorageSync('dataPost')
                reviewService.postReview(s, id => {
                    wx.reLaunch({
                        url: '/subpackage_admin/addListing/marketing?type=review&id=' + id
                    })
                })
            } else {
                if (s.type == 'event') {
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
                s.title = e.detail.value.title
                s.alias = e.detail.value.alias
                that.afterFirstStep(s.type)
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
            complete: function (r) {}
        })
    },
    afterFirstStep: function (val) {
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

    changeTitle(e) {
        var s = wx.getStorageSync('dataPost')
        s.title = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    editor(e) {
        var that = this
        var v = e.detail.value
        that.setData({
            basicEditor: !v
        })
    },
    changeDesc(e) {
        var s = wx.getStorageSync('dataPost')
        s.introtext = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeDescHTML(e) {
        var s = wx.getStorageSync('dataPost')
        s.introtext = e.detail.html
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    changeAnonymous(e) {
        var s = wx.getStorageSync('dataPost')
        s.alias = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    isAnonymous(e) {
        var s = wx.getStorageSync('dataPost')
        s.anonymous = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },

    //add picture to the librairie
    addMedia: function () {
        var that = this
        app.globalData.isChoosingImage = true
        wx.chooseMedia({
            count: 9 - that.data.medias.length,
            mediaType: ['image', 'video'],
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                app.globalData.isChoosingImage = false
                res.tempFiles.forEach(file => {
                    var media = {
                        type: res.type,
                        src: file.tempFilePath
                    }
                    that.data.medias.push(media)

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
    DelImg(e) {
        var that = this
        var tmp = that.data.medias;
        tmp.splice(e.currentTarget.dataset.i, 1)
        that.setData({
            medias: tmp
        })
        wx.setStorageSync('medias', that.data.medias)
    },
    ViewImage(e) {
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
            showPinModal: false
        })
    },
    /**
     * Classifieds
     */
    showCategories() {
        classifiedService.getCategories(categories => {
            app.loading(false)
            this.setData({
                displayCategories: true,
                categories
            })
        })
    },
    inputChange(e) {
        var s = wx.getStorageSync('dataPost')
        var field = e.currentTarget.dataset.name
        var value = e.detail.value

        s[field] = value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s,
        })
    },
    getCategoryName(val) {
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
    selectCategory(e) {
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
    onChangeCharity(e) {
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
    onChangeSwap(e) {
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
    selectSwapCategory(e) {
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
    selectCharity(e) {
        var s = wx.getStorageSync('dataPost')
        s.charity.cid = e.detail.value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    charityPercentage(e) {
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
    classifiedRadioChange: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        s.jr_typeclas = e.detail.value;
        if (s.jr_typeclas == 'second-hand-sales') {
            s.type = 'sell'
        }
        wx.setStorageSync('dataPost', s)

        var typeclass = ''
        classifiedService.getClassifiedType(types => {
            types.forEach(e => {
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
    readmoreCharity(e) {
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
    checkboxChangeMainTag: function (e) {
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
        placeService.getTags(tags => {
            that.setData({
                mainTags: tags,
                displayMainTags: true
            })
        })
    },
    selectTag(e) {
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
    locationSwitch(e) {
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
                    if (typeof user.location == 'undefined' || user.location.errMsg != 'getLocation:ok') {
                        var api = wx.getStorageSync('api')
                        lat = api.latitude
                        long = api.longitude
                    } else {
                        lat = user.location.latitude
                        long = user.location.longitude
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
    mapChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        var ctx = wx.createMapContext('map')
        if (e.type == 'end' && (that.data.showMap || that.data.showPinModal)) {
            ctx.getCenterLocation({
                success: function (loc) {
                    s.location = {
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                    }
                    wx.setStorageSync('dataPost', s)
                },
            })
        }
    },

    getAddressFromPin() {
        var that = this
        var s = wx.getStorageSync('dataPost')
        placeService.getAddressFromGeo(s.location, r => {
            app.ln('ADDLISTING_OVERRIDE_ADDRESS', str => {
                if (typeof s.jr_localaddress != 'undefined' && s.jr_localaddress != '') {
                    app.showModal({
                        cancelText: "MODAL_NO",
                        confirmText: "MODAL_OK",
                        content: str + ' ' + r.address,
                        showCancel: true,
                        title: 'Change address?',
                        success: (result) => {
                            if (result.confirm) {
                                s.jr_localaddress = r.address
                                s.jr_englishaddress = r.pinyin
                                wx.setStorageSync('dataPost', s)
                                that.setData({
                                    s
                                })
                            }
                        },
                    })
                } else {
                    s.jr_localaddress = r.address
                    s.jr_englishaddress = r.pinyin
                    wx.setStorageSync('dataPost', s)
                    that.setData({
                        s
                    })
                }
            })
        })
    },
    //EVENT
    changeDayEventType(e) {
        var value = e.detail.value
        var s = wx.getStorageSync('dataPost')
        s.jr_multidayevent = value
        wx.setStorageSync('dataPost', s)
        this.setData({
            s
        })
    },
    validTime: function (e) {
        var that = this
        var field = e.currentTarget.dataset.field
        var value = e.detail.value
        var s = wx.getStorageSync('dataPost')
        s[field] = value

        wx.setStorageSync('dataPost', s)
        that.setData({
            s,
        })
    },
    onConfirmCalendar(e) {
        var that = this
        var date = e.detail
        var s = that.data.s

        function parseDate(d) {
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
                    var dates = []
                    date.forEach(element => {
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
                    var dates = []
                    date.forEach(element => {
                        dates.push(parseDate(element))
                    });

                    dates.sort()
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
    openCalendar: function () {
        var that = this
        var defaultDate = []
        var s = that.data.s
        app.loading()
        if (s.jr_eventday) {
            var d1 = new Date(s.jr_eventday.replace(/\-/g, '/'))

            if (s.jr_multidayevent == 'single') {
                defaultDate = d1.getTime()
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

    format(e) {
        var that = this
        let {
            name,
            value
        } = e.target.dataset

        if (name == "color") {
            var colorData = that.data.colorData
            colorData.pickerData.hex = that.data.color
            this.setData({
                colorData,
                colorType: 'color',
                showColor: true
            })
        } else if (name == "backgroundColor") {
            var colorData = that.data.colorData
            colorData.pickerData.hex = that.data.background
            this.setData({
                colorData,
                colorType: 'background',
                showbackground: true
            })
        } else {
            if (!name) return
            this.editorCtx.format(name, value)
        }

    },
    onChangeColor(e) {
        this.setData({
            colorData: e.detail.colorData,
            color: e.detail.colorData.pickerData.hex
        })
        this.editorCtx.format('color', e.detail.colorData.pickerData.hex)
    },
    onChangeColorB(e) {
        this.setData({
            backgroundData: e.detail.colorData,
            background: e.detail.colorData.pickerData.hex
        })
        this.editorCtx.format('backgroundColor', e.detail.colorData.pickerData.hex)
    },
    onStatusChange(e) {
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
        wx.chooseImage({
            count: 1,
            success: function (images) {
                app.globalData.isChoosingImage = false
                var mediaService = require('../../services/mediaService.js')
                var s = wx.getStorageSync('dataPost')

                var lid = 0
                var rid = 0
                var type = 'listing'
                if (s.id > 0) {
                    lid = s.id
                }
                mediaService.addMediaTmp(lid, rid, type, images.tempFilePaths[0], 'photo', (r) => {
                    app.loading(false)
                    that.editorCtx.insertImage({
                        src: r.url,
                    })
                })
            }
        })
    },
    bindchangeStars(e) {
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
    search(e) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events'])
            that.setData({
                results: r,
                query: e.detail.value,
            })
        })
    },
    searchPlace(e) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places']
            that.setData({
                results: r,
                query: e.detail.value
            })
        })
    },
    selectListing(e) {
        var that = this
        var item = e.currentTarget.dataset.val
        var s = wx.getStorageSync('dataPost')

        s.ref = item
        if (s.type == 'event') {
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
    editWechatAd(e) {
        var s = wx.getStorageSync('dataPost')
        s.readmoreWechat = e.detail.value
        this.setData({
            s
        })
        wx.setStorageSync('dataPost', s)
    },
    getWechatAd() {
        var that = this
        var s = wx.getStorageSync('dataPost')
        listingService.getReference(that.data.s.readmoreWechat, data => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image]
            s.media = data.image
            that.setData({
                s,
                medias: [data.image]
            })
            that.editorCtx.setContents({
                html: s.introtext
            })
            wx.setStorageSync('dataPost', s)
        })
    },
    //get the reference for an article
    editReference(e) {

        var s = wx.getStorageSync('dataPost')
        s.reference = e.detail.value
        this.setData({
            s
        })
        wx.setStorageSync('dataPost', s)
    },
    getReference() {
        var that = this
        var s = wx.getStorageSync('dataPost')

        articleService.getReference(that.data.s.reference, data => {
            s.title = data.title
            s.introtext = data.introtext
            that.data.medias = [data.image]
            s.media = data.image
            that.setData({
                s,
                medias: [data.image]
            })
            that.editorCtx.setContents({
                html: s.introtext
            })
            wx.setStorageSync('dataPost', s)
        })
    },
    tagsArtcileRadioChange(e) {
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
        s.ref = {
            id: null,
            title: that.data.s.jr_localaddress
        }
        s.jr_eventlocation = 0
        wx.setStorageSync('dataPost', s)
        that.setData({
            s
        })

        if (s.jr_latitude && s.jr_longitude) {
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
                        lat = api.latitude
                        long = api.longitude
                    } else {
                        lat = user.location.latitude
                        long = user.location.longitude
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
            showPinModal: true
        })
    },
    onLoad: function (options) {
        var that = this
        var api = wx.getStorageSync('api')

        app.onLoad()

        userService.getUser(function (user) {
            var lat
            var long
            that.setData({
                user: user
            })
            if (user.account == 'registered') {
                if (typeof options != 'undefined' && typeof options.review != 'undefined') {
                    if (options.review != 1 && options.review != 0) {
                        options.review = 0
                    }
                    that.setData({
                        isReview: options.review,
                    })
                    if (typeof options != 'undefined' && typeof options.rid != 'undefined') {
                        reviewService.getReview(options.rid, res => {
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
                        reviewService.getReviewListing(options.id, res => {
                            var s = {}
                            s.ref = res.data.obj
                            s.type = 'review'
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
                        success: function (res) {
                            if (res.data.success == true) {
                                var s = res.data.obj
                                wx.setStorageSync('dataPost', s)

                                if (s.type == 'classified') {
                                    var typeclass = ''
                                    classifiedService.getClassifiedType(types => {
                                        types.forEach(e => {
                                            if (e.value == s.jr_typeclas) {
                                                typeclass = e.text
                                            }
                                        });
                                        that.setData({
                                            typeclass
                                        })
                                    })
                                } else if (typeof options != 'undefined' && (options.type == 'sell' || s.type == 'sell')) {
                                    that.getCategoryName(s.jr_categorysell)
                                    if (typeof s.charity != 'undefined' && typeof s.charity.percentage != 'undefined') {
                                        that.setData({
                                            minChartiry: s.charity.percentage
                                        })
                                    }
                                } else if (typeof options != 'undefined' && (options.type == 'place' || s.type == 'place')) {
                                    if (typeof options.event_id != undefined) {
                                        s.event_id = options.event_id
                                        wx.setStorageSync('dataPost', s)
                                    }
                                    placeService.getTags(tags => {
                                        var s = wx.getStorageSync('dataPost')

                                        that.setData({
                                            mainTags: tags
                                        })
                                        for (var i = 0; i < tags.length; i++) {
                                            if (s.tags.find(t => t.value === tags[i].value)) {
                                                s.jr_businesstype = tags[i].value
                                                that.setData({
                                                    mainTagsPlace: tags[i].text,
                                                    subTags: tags[i].subTags,
                                                })
                                            }
                                        }
                                        s.jr_keywords = []
                                        for (var j = 0; j < that.data.subTags.length; j++) {
                                            if (s.tags.find(t => t.value === that.data.subTags[j].value)) {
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
                                        that.setData({
                                            physicalStore: true,
                                            showMap: true,
                                            map: {
                                                lat: s.jr_latitude,
                                                long: s.jr_longitude,
                                                scale: 18
                                            }
                                        })
                                    }
                                    if (s.jr_status.includes('online-service-delivery')) {
                                        that.setData({
                                            delivery: true
                                        })
                                    }
                                    //} else if (typeof options != 'undefined' && (options.type == 'event' || s.type == 'event')) {
                                } else if (typeof options != 'undefined' && (options.type == 'article' || s.type == 'article')) {
                                    articleService.getMainTags(tags => {
                                        tags.forEach((t, i) => {
                                            if (t.value == s.tag) {
                                                tags[i].checked = true
                                            }
                                        });
                                        that.setData({
                                            tagsArticle: tags
                                        })
                                    })
                                }
                                that.setData({
                                    s,
                                    calendar: that.data.calendar,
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
                    var s = {}
                    if (typeof user.location == 'undefined' || user.location.errMsg != 'getLocation:ok') {
                        lat = api.lat
                        long = api.long
                    } else {
                        lat = user.location.latitude
                        long = user.location.longitude
                    }

                    that.setData({
                        map: {
                            lat,
                            long,
                            scale: 18
                        }
                    })

                    if (typeof options != 'undefined' && typeof options.type != 'undefined') {
                        s.type = options.type

                        if (s.type == 'event') {
                            s.jr_multidayevent = 'single'
                        }

                        if (s.type == 'review' || s.type == 'event') {
                            that.setData({
                                displayContent: true
                            })
                        }

                        if (!user.isAdmin && !user.isCityManager) {
                            userService.getContent(user.uid, resC => {
                                that.setData({
                                    results: resC.entries.places
                                })
                            })
                        }
                        wx.setStorageSync('dataPost', s)
                    }

                    if (typeof options.event_id != undefined) {
                        s.event_id = options.event_id
                        wx.setStorageSync('dataPost', s)
                    }

                    that.setData({
                        s,
                        edit: false,
                        loading: false
                    })

                    if (typeof s.location != 'undefined' && typeof s.location.latitude != 'undefined') {
                        placeService.getAddressFromGeo(s.location, r => {
                            s.jr_localaddress = r.address
                            s.jr_englishaddress = r.pinyin
                            wx.setStorageSync('dataPost', s)
                            that.setData({
                                s
                            })
                        })
                    }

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

        if (options.type == 'article') {
            articleService.getMainTags(tags => {
                that.setData({
                    tagsArticle: tags
                })
            })
        }
        wx.getSystemInfo({
            success(res) {
                that.setData({
                    rpxRatio: res.screenWidth / 750,
                    onChangeColor: that.onChangeColor,
                    onChangeColorB: that.onChangeColorB,
                })
            }
        })
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady: function () {

    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow: function () {

    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide: function () {},

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload: function () {
        // user.login()
    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh: function () {

    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {

    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage: function () {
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
    }
})