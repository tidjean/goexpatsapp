var user = require('../../services/user.js')
var app = getApp()

Component({
    /**
     * Component properties
     */
    properties: {
        user: Object,
    },

    /**
     * Component initial data
     */
    data: {
        modalUser: false,
        groups: {}
    },

    /**
     * Component methods
     */
    methods: {
        showModal() {
            var that = this
            if (this.data.user.id > 0) {
                this.setData({
                    modalUser: true
                })
            }
            var q = wx.createSelectorQuery().in(that)
            q.select('#dialog-' + this.data.user.id).boundingClientRect()
            q.exec((restRect) => {
                if (restRect.length > 0) {
                    that.setData({
                        top: restRect[0].top - 16
                    })
                }
            })
        },
        hideModal() {
            this.setData({
                modalUser: false,
                modalGroups: false
            })
        },
        talk() {
            var that = this
            user.getUser(userData => {
                var logged = (userData.account == 'registered') ? true : false
                if (logged) {
                    app.navigate2({
                        url: '/pages/messages/message?uid=' + that.data.user.id
                    })
                } else {
                    this.setData({
                        login: true
                    })
                }
            })
        },
        shop() {
            var that = this
            if (that.data.user.hasShop) {
                app.navigate2({
                    url: '/pages/account/shop?id=' + that.data.user.id
                })
            }
        },
        content() {
            app.navigate2({
                url: '/pages/account/content?content=content&id=' + this.data.user.id
            })
        },
        editGroups() {
            this.setData({
                modalGroups:true
            })
        },
        GroupChange(e) {
            console.log(e)
            var that = this
            var groupSelected = e.detail.value
            that.data.user.groups.forEach((v) => {
                console.log(typeof groupSelected)
                if (groupSelected.includes(v.id) && v.in == false){
                    that.selectGroup(v.id, true)
                    user.saveGroups(that.data.user.id, that.data.user.groups)
                } else if  (!groupSelected.includes(v.id) && v.in == true) {
                    that.selectGroup(v.id, false)
                    user.saveGroups(that.data.user.id, that.data.user.groups)
                }
            })
        },
        selectGroup(id, t){
            var that = this
            that.data.user.groups.forEach((v, i) => {
                if (v.id == id) {
                    that.data.user.groups[i].in = t
                    that.setData({
                        user:that.data.user
                    })
                    if (t && v.parent_id != 1) {
                        console.log(v.parent_id)
                        return that.selectGroup(v.parent_id, true)
                    } else {
                        return true
                    }
                }
            })
        }
    },
    ready() {
        var that = this
        user.getUser(userData => {
            that.setData({
                isAdmin: userData.isAdmin
            })
        })
    }
})