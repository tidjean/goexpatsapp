var user = require('../../services/user.js')
var classifiedService = require('../../services/classifiedService.js')
var placeService = require('../../services/placeService.js')
import {
    $wuxCalendar
} from '../../dist/index'
var app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        CustomBar: app.globalData.CustomBar,
        basicEditor: true,
        user: {},
        images: [],
        dataPost: {},
        action: 'main',
        items: null,
        displayjr_businesstype: false,
        loading: true,
        calendar: {},
        times: {},
        minChartiry:20,
        itemsCalendar: {
            options: {
                monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
                monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursay', 'Friday', 'Saturday'],
                dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
            },
            valueTime: '',
            times: [
                ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', ],
                ['00', '15', '30', '45'],
            ],
            toolbar: {
                title: "Time",
                cancelText: "Cancel",
                confirmText: "Valid"
            },
            skip: true
        },
        color: '#000000',
        background: '#fffff',
        colorData: {
            //基础色相，即左侧色盘右上顶点的颜色，由右侧的色相条控制
            hueData: {
                colorStopRed: 255,
                colorStopGreen: 0,
                colorStopBlue: 0,
            },
            //选择点的信息（左侧色盘上的小圆点，即你选择的颜色）
            pickerData: {
                x: 0, //选择点x轴偏移量
                y: 480, //选择点y轴偏移量
                red: 0,
                green: 0,
                blue: 0,
                hex: '#000000'
            },
            //色相控制条的位置
            barY: 0
        },
        backgroundData: {
            //基础色相，即左侧色盘右上顶点的颜色，由右侧的色相条控制
            hueData: {
                colorStopRed: 255,
                colorStopGreen: 0,
                colorStopBlue: 0,
            },
            //选择点的信息（左侧色盘上的小圆点，即你选择的颜色）
            pickerData: {
                x: 0, //选择点x轴偏移量
                y: 0, //选择点y轴偏移量
                red: 255,
                green: 255,
                blue: 255,
                hex: '#ffffff'
            },
            //色相控制条的位置
            barY: 0
        },
        rpxRatio: 1,
        forceCharity: false
    },
    formSubmit: function (e) {
        var that = this
        var s = wx.getStorageSync('dataPost')

        if (e.detail.value.title == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter a title.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'classified' && (typeof s.jr_typeclas == 'undefined' || s.jr_typeclas == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please define the classified\'s type',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter your pseudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && (typeof s.jr_categorysell == 'undefined' || s.jr_categorysell == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please select a category.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && typeof s.charity != 'undefined' && s.charity.activated && (typeof s.jr_classifiedprice == 'undefined' || s.jr_classifiedprice == '')) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter the price in RMB.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'sell' && that.data.images.length == 0 && !that.data.edit) {
            wx.showModal({
                title: 'Oops...',
                content: 'Please upload at least one image.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'place' && typeof s.jr_businesstype == 'undefined') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please define the main tag.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'place' && typeof s.jr_status == 'undefined') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please define the location',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (s.type == 'event' && typeof s.jr_eventday == 'undefined') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please select a date',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else if (that.data.user.account != 'registered' && e.detail.value.alias == '') {
            wx.showModal({
                title: 'Oops...',
                content: 'Please enter your pseudo.',
                showCancel: false,
                confirmText: 'Ok',
            })
        } else {

            //clean event information
            if (s.type == 'event') {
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
                        s.jr_repeatingdays = ''
                        break;
                    case 'repeat':
                        s.jr_day2 = ''
                        s.jr_timestart2 = ''
                        s.jr_timeend2 = ''
                        s.jr_day3 = ''
                        s.jr_timestart3 = ''
                        s.jr_timeend3 = ''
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
        wx.getSystemInfo({
            success: function (res) {
                if (res.platform != 'ios') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'This is a beta option, it may crash the mini-app',
                        showCancel: false,
                        title: 'Beta feature',
                        success: () => {
                            that.setData({
                                basicEditor: !v
                            })
                        }
                    })
                } else {
                    that.setData({
                        basicEditor: !v
                    })
                }
            }
        })
    },
    changeDesc(e){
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
    addPicture: function () {
        var that = this
        wx.chooseImage({
            count: 9 - that.data.images.length,
            sizeType: ['original', 'compressed'],
            sourceType: ['album', 'camera'],
            success(res) {
                for (var i = 0; i < res.tempFilePaths.length; i++) {
                    var check = app.checkImageExtension(res.tempFilePaths[i])
                    if (check) {
                        that.data.images.push(res.tempFilePaths[i])
                    } else {
                        wx.showModal({
                            title: 'Incorrect format',
                            content: 'Please select an image (png, jpeg, jpg, gif or svg).',
                            showCancel: false,
                            confirmText: 'Ok',
                        })
                    }
                }
                that.setData({
                    images: that.data.images
                })
                wx.setStorageSync('images', that.data.images)
            }
        })
    },

    //display or delete the picture
    imageClick: function (e) {
        var that = this
        wx.showModal({
            title: 'Image',
            content: 'Do you want to delete or display as full screen the picture',
            showCancel: true,
            cancelText: 'Delete',
            confirmText: 'Show',
            success: function (res) {
                if (res.confirm) {
                    wx.previewImage({
                        current: that.data.images[e.currentTarget.dataset.i],
                        urls: that.data.images,
                    })
                } else {
                    var tmp = that.data.images;
                    tmp.splice(e.currentTarget.dataset.i, 1)
                    that.setData({
                        images: tmp
                    })
                    wx.setStorageSync('images', that.data.images)
                }
            },
            fail: function (res) {},
            complete: function (res) {},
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
            showbackground: false
        })
    },

    /**
     * Classifieds
     */
    showCategories() {
        classifiedService.getCategories(categories => {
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
        console.log('=============', e.detail.value)
        if (typeof s.charity.csid == 'undefined'){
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
        s.charity.percentage = e.detail.value[0]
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

            console.log(types, s.jr_typeclas)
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
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/terms-and-conditions',
        })
    },
    readmoreCharity(e) {
        var url = e.currentTarget.dataset.url
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/' + url,
        })
    },
    recommandCharity() {
        var domaine = app.globalData.subDomain
        app.navigate2({
            url: '/pages/page/iframe?url=https://' + domaine + '.goexpats.com/introduce-charity',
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
            that.setData({
                showMap: value
            })
        }
    },
    mapChange(e) {
        var that = this
        var s = wx.getStorageSync('dataPost')
        var ctx = wx.createMapContext('map')
        if (e.type == 'end' && that.data.showMap) {
            ctx.getCenterLocation({
                success: function (loc) {
                    s.location = {
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                    }
                    wx.setStorageSync('dataPost', s)

                    placeService.getAddressFromGeo(s.location, r => {
                        s.jr_localaddress = r.address
                        s.jr_englishaddress = r.pinyin
                        wx.setStorageSync('dataPost', s)
                        that.setData({
                            s
                        })
                    })
                },
            })
        }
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
        var value = e.detail.label.replace(',', ':')
        var s = wx.getStorageSync('dataPost')
        s[field] = value
        that.data.times[field] = e.detail.value

        wx.setStorageSync('dataPost', s)
        that.setData({
            s,
            times: that.data.times
        })
    },
    openCalendar: function (e) {
        var that = this
        var field = e.currentTarget.dataset.field

        const now = new Date()
        var minDate = now.getTime()
        console.log(minDate)

        switch (field) {
            case 'jr_repeatingdays':
                if (typeof that.data.calendar.jr_eventday == 'undefined') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'Define the starting date first',
                        showCancel: false,
                        title: 'Oops!',
                    })
                    return
                }
                var d = new Date(that.data.s.jr_eventday)
                minDate = d.getTime()
                break;
            case 'jr_day2':
                if (typeof that.data.calendar.jr_eventday == 'undefined') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'Define the starting date first',
                        showCancel: false,
                        title: 'Oops!',
                    })
                    return
                }
                var d = new Date(that.data.s.jr_eventday)
                minDate = d.setDate(d.getDate() - 1)
                break;
            case 'jr_day3':
                if (typeof that.data.calendar.jr_day2 == 'undefined') {
                    wx.showModal({
                        confirmText: 'Ok',
                        content: 'Define the date event 2 first',
                        showCancel: false,
                        title: 'Oops!',
                    })
                    return
                }
                var d = new Date(that.data.s.jr_day2)
                minDate = d.setDate(d.getDate() - 1)
                break;

            default:
                break;
        }

        var cal = {
            monthNames: that.data.itemsCalendar.options.monthNames,
            monthNamesShort: that.data.itemsCalendar.options.monthNamesShort,
            dayNames: that.data.itemsCalendar.options.dayNames,
            dayNamesShort: that.data.itemsCalendar.options.dayNamesShort,
            minDate,
            value: that.data.calendar[field],
            onChange: (values, displayValues) => {
                var s = wx.getStorageSync('dataPost')
                s[field] = displayValues[0];
                that.data.calendar[field] = values
                wx.setStorageSync('dataPost', s)
                that.setData({
                    s,
                    calendar: that.data.calendar
                })
            }
        }
        if (field == 'jr_repeatingdays') {
            var d2 = new Date(that.data.s.jr_eventday)
            cal.maxDate = d2.setDate(d2.getDate() + 62)
        }

        $wuxCalendar().open(cal)
    },


    ////////EDITOR

    onEditorReady() {
        const that = this
        wx.createSelectorQuery().select('#editor').context(function (res) {
            that.editorCtx = res.context
            that.editorCtx.setContents({
                html: that.data.s.introtext
            })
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
        wx.chooseImage({
            count: 1,
            success: function (images) {
                var mediaService = require('../../services/mediaService.js')
                var s = wx.getStorageSync('dataPost')
                var lid = 0
                var rid = 0
                var type = 'listing'
                if (s.id > 0) {
                    lid = s.id
                }
                mediaService.addMediaTmp(lid, rid, type, images.tempFilePaths[0], (r) => {
                    app.loading(false)
                    that.editorCtx.insertImage({
                        src: r.url,
                    })
                })
            }
        })
    },
    /////////EDITOR END

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (options) {
        var that = this

        user.getUser(function (userData) {
            var lat
            var long
            that.setData({
                user: userData
            })
            if (userData.account == 'registered') {

                if (typeof options.id != 'undefined') {
                    app.callApi({
                        url: 'object=content&action=getEdit&id=' + options.id,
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
                                } else if (options.type == 'sell' || s.type == 'sell') {
                                    that.getCategoryName(s.jr_categorysell)
                                    if (typeof s.charity != 'undefined' && typeof s.charity.percentage != 'undefined'){
                                        that.setData({
                                            minChartiry: s.charity.percentage
                                        })
                                    }
                                } else if (options.type == 'place' || s.type == 'place') {

                                    placeService.getTags(tags => {
                                        that.setData({
                                            mainTags: tags
                                        })
                                        for (var i = 0; i < tags.length; i++) {
                                            if (s.jr_businesstype == tags[i].value) {
                                                that.setData({
                                                    mainTagsPlace: tags[i].text,
                                                    subTags: tags[i].subTags,
                                                })
                                            }
                                        }
                                        for (var j = 0; j < that.data.subTags.length; j++) {
                                            if (s.jr_keywords.includes(that.data.subTags[j].value)) {
                                                that.data.subTags[j].checked = true
                                            }
                                        }
                                        that.setData({
                                            subTags: that.data.subTags,
                                        })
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
                                } else if (options.type == 'event' || s.type == 'event') {
                                    that.data.itemsCalendar.date = s.jr_eventday
                                    that.setData({
                                        itemsCalendar: that.data.itemsCalendar
                                    })

                                    var d = new Date()
                                    var d1 = new Date(s.jr_eventday)
                                    that.data.calendar.jr_eventday = [d1.getTime()]

                                    that.data.times.jr_timestart = s.jr_timestart.split(':')
                                    that.data.times.jr_timeend = s.jr_timeend.split(':')

                                    if (s.jr_multidayevent == 'yes') {
                                        var d2 = new Date(s.jr_day2)
                                        that.data.calendar.jr_day2 = [d2.getTime()]
                                        var d3 = new Date(s.jr_day3)
                                        that.data.calendar.jr_day3 = [d3.getTime()]
                                        that.data.times.jr_timestart2 = s.jr_timestart2.split(':')
                                        that.data.times.jr_timeend2 = s.jr_timeend2.split(':')
                                        that.data.times.jr_timestart3 = s.jr_timestart3.split(':')
                                        that.data.times.jr_timeend3 = s.jr_timeend3.split(':')
                                    } else if (s.jr_multidayevent == 'repeat') {
                                        var d4 = new Date(s.jr_repeatingdays)
                                        that.data.calendar.jr_repeatingdays = [d4.getTime()]
                                    }
                                }

                                that.setData({
                                    s,
                                    calendar: that.data.calendar,
                                    times: that.data.times,
                                    edit: true,
                                    loading: false
                                })
                            } else {
                                that.setData({
                                    loading: false
                                })
                                app.modalError(res.data.message)
                            }
                        }
                    })
                } else {
                    var s = {}

                    if (typeof userData.location == 'undefined' || userData.location.errMsg != 'getLocation:ok') {
                        lat = app.globalData.center.lat
                        long = app.globalData.center.long
                    } else {
                        lat = userData.location.latitude
                        long = userData.location.longitude
                    }

                    that.setData({
                        map: {
                            lat,
                            long,
                            scale: 18
                        }
                    })
                    s.location = {
                        latitude : lat,
                        longitude: long
                    }

                    if (typeof options.type != 'undefined') {
                        s.type = options.type

                        if (s.type == 'event') {
                            s.jr_multidayevent = 'no'
                        }
                        wx.setStorageSync('dataPost', s)
                    }

                    that.setData({
                        s,
                        edit: false,
                        loading: false
                    })

                    placeService.getAddressFromGeo(s.location, r => {
                        s.jr_localaddress = r.address
                        s.jr_englishaddress = r.pinyin
                        wx.setStorageSync('dataPost', s)
                        that.setData({
                            s
                        })
                    })

                    wx.setStorageSync('dataPost', s)
                }
            } else {
                that.setData({
                    login: true,
                    loading: false
                })
            }
        })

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
        user.login()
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

    },
    onShareTimeline() {}
})