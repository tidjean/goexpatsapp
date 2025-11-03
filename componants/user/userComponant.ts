// Converted from JS to TS
// TODO: Add proper TypeScript types

var user = require('../../services/userService')

Component({
    /**
     * Component properties
     */
    properties: {
        user: {
            type: Object,
            value: {},
            observer: function(newVal: any) {
                if (newVal == null || typeof newVal !== 'object') {
                    this.setData({ user: {} });
                }
            }
        },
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
            if (this.data.user && this.data.user.uid > 1) {
                this.setData({
                    modalUser: true
                })
            }
            var q = wx.createSelectorQuery().in(that)
            q.select('#dialog-' + (this.data.user?.uid || '0')).boundingClientRect()
            q.exec((restRect) => {
                if (Array.isArray(restRect) && restRect.length > 0 && restRect[0] != null) {
                    that.setData({
                        top: restRect[0].top - 16
                    })
                }
            })
        },
        hideModal() {
            this.setData({
                modalUser: false
            })
        },
        talk() {
            var that = this
            user.getUser(userData => {
                var logged = (userData.account == 'registered') ? true : false
                if (logged) {
                    getApp<IAppOption>().navigate2({
                        url: '/subpackage/messages/message?uid=' + (that.data.user?.uid || '')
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
            if (that.data.user && that.data.user.hasShop) {
                getApp<IAppOption>().navigate2({
                    url: '/subpackage_admin/account/shop?id=' + (that.data.user?.uid || '')
                })
            }
        },
        content() {
            getApp<IAppOption>().navigate2({
                url: '/subpackage_admin/account/content?content=content&id=' + (this.data.user?.uid || '')
            })
        },
        editGroups(a) {

            var that = this
            var id = a.currentTarget.dataset.group
            var value = !a.currentTarget.dataset.value

            that.selectGroup(id, value)
            if (that.data.user && Array.isArray(that.data.user.groups)) {
                user.saveGroups(that.data.user.uid, that.data.user.groups)
            }
        },
        selectGroup(id, t) {
            var that = this
            if (!(that.data.user && Array.isArray(that.data.user.groups))) return
            that.data.user.groups.forEach((v, i) => {
                if (v.id == id) {
                    that.data.user.groups[i].in = t
                    that.setData({
                        user: that.data.user
                    })
                    if (t && v.parent_id != 1) {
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
        
    // ready lifecycle: set admin flag

        user.getUser(userData => {
            that.setData({
                isAdmin: userData.isAdmin
            })
        })
    }
})