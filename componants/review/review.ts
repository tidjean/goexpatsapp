// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/review.js
const userService = require('../../services/userService')
let reviewService = require('../../services/reviewService')

Component({
    /**
     * Component properties
     */
    properties: {
        art: {
            type: Object,
            value: {}
        },
        click: {
            type: Boolean,
            value: false
        },
        border: {
            type: Boolean,
            value: false
        },
        index: {
            type: Boolean,
            value: false
        },
    },

    /**
     * Component initial data
     */
    data: {
        showShareMenu: false,
        deleted: false,
        showEditReviewModal: false,
        editingComment: '',
        card: {
            isCard: true,
            path: '',
            type: 'review'
        }
    },

    /**
     * Component methods
     */
    methods: {
        // Return the best listing id for this review (legacy fields fallback)
        getListingId() {
            const art = this.data.art || {}
            return art.contentid || art.pid || art.idListing || art.id || 0
        },
        showPicture(e) {
            const that = this
            if (!that.data.index) {
                let index = e.currentTarget.dataset.index
                let medias = []

                that.data.art.medias.forEach(e => {
                    medias.push({
                        url: e.src,
                        type: e.type == 'photo' ? 'image' : 'video',
                    })
                })
                wx.previewMedia({
                    sources: medias,
                    current: index,
                    showmenu: true
                })
            } else {
                // go to the listing if we dont open the pictures
                getApp<IAppOption>().navigate2({
                    url: '/pages/page/go?id=' + this.getListingId(),
                })
            }
        },
        click() {
            if (this.data.click) {
                getApp<IAppOption>().navigate2({
                    url: '/pages/page/go?id=' + this.getListingId(),
                })
            }
        },

        openEditModal() {
            this.setData({
                showManageModal: true
            })
        },

        openEditReviewModal() {
            // Close manage modal and open edit review modal
            this.setData({
                showManageModal: false,
                showEditReviewModal: true,
                // initialize editing buffer from existing comment (supports either key)
                editingComment: this.data.art.comment || this.data.art.comments || ''
            })
        },

        closeEditReviewModal() {
            this.setData({
                showEditReviewModal: false
            })
        },

        onRatingChange(e: any) {
            this.setData({
                'art.rating': e.detail
            })
        },

        onCommentChange(e: WechatMiniprogram.Input) {
            // update the editing buffer so saveReview can pick it up
            this.setData({
                editingComment: e.detail.value
            })
        },

        saveReview() {
            const that = this
            let comment = this.data.editingComment || this.data.art.comment || ''
            let rating = this.data.art.rating || 0

            if (!comment || comment.trim() === '') {
                getApp<IAppOption>().showModal({
                    title: 'MODAL_ERROR',
                    content: 'MODAL_COMMENT_EMPTY',
                    showCancel: false,
                    confirmText: 'MODAL_OK',
                })
                return
            }

            getApp<IAppOption>().loading()

            // Call the API to update the review
            reviewService.postReview({
                rid: that.data.art.id,
                comment: comment,
                rating: rating,
                id: that.getListingId()
            }, () => {
                getApp<IAppOption>().loading(false)
                getApp<IAppOption>().showModal({
                    title: 'MODAL_SUCCESS',
                    content: 'MODAL_REVIEW_UPDATED',
                    showCancel: false,
                    confirmText: 'MODAL_OK',
                    success() {
                        // Update the local data
                        that.data.art.comment = comment
                        that.data.art.rating = rating
                        that.data.art.rating_png = rating

                        that.setData({
                            art: that.data.art,
                            showEditReviewModal: false
                        })

                        // Trigger parent page refresh if available
                        let pages = getCurrentPages()
                        if (pages.length > 0) {
                            let page = pages[pages.length - 1]
                            if (typeof page.getReview === 'function') {
                                page.getReview()
                            }
                        }
                    }
                })
            })
        },

        delete() {
            const that = this
            getApp<IAppOption>().showModal({
                title: 'MODAL_DELETE',
                content: 'MODAL_ARE_YOU_SURE',
                showCancel: true,
                cancelText: "MODAL_NO",
                confirmText: "MODAL_YES",
                success(res) {
                    if (res.confirm) {
                        // Use reviewService.delete to perform deletion (handles loading and errors)
                        reviewService.delete(that.data.art.id, () => {
                            let pages = getCurrentPages()
                            let page = pages[pages.length - 1];

                            // hide the modal (use the captured `that` reference)
                            that.setData({
                                showManageModal: false
                            })

                            // If we're on moderation pages, refresh moderation list.
                            if (page.route.indexOf('moderation') != -1) {
                                page.getModeration()
                                return
                            }

                            // If the page provides a getReview() function (listing pages), call it
                            // to refresh the reviews list. Otherwise hide this review component
                            // to preserve the previous optimistic behavior.
                            try {
                                if (typeof page.getReview === 'function') {
                                    page.getReview()
                                    return
                                }
                            } catch (e) {
                                // ignore errors and fall back to hiding the review
                            }

                            // Otherwise hide this review component instead of reloading the whole page.
                            that.setData({ deleted: true })
                        })
                    }
                },
                // loading handled by the reviewService.delete call
            })
        },
        validate() {
            const that = this
            getApp<IAppOption>().loading()
            getApp<IAppOption>().callApi({
                url: 'reviews/' + that.data.art.id + '/validate',
                success(res) {
                    let pages = getCurrentPages()
                    let page = pages[pages.length - 1];

                    if (page.route.indexOf('moderation') != -1) {
                        page.getModeration()
                    } else {
                        getApp<IAppOption>().refresh()
                    }
                },
            })
        },
        share() {
            const that = this
            const path = '/pages/page/go?id=' + that.getListingId() + '&cardId=' + that.data.art.id + '&api=' + getApp<IAppOption>().getApi()
            that.data.card.path = path
            that.data.card.title = that.data.art.user.shareName + '\'s review: ' + that.data.art.titleListing
            that.data.card.medias = that.data.art.medias
            that.setData({
                showShareMenu: true,
                card: that.data.card
            })
        },
        reply(e) {
            const that = this
            let reply = e.detail.value
            if (reply == '') {
                getApp<IAppOption>().showModal({
                    title: "MODAL_ERROR",
                    content: "MODAL_REPLY_EMPTY",
                    showCancel: false,
                    confirmText: "MODAL_OK",
                })
            } else {
                //add the reply on the app
                userService.getUser(function (userData) {
                    if (userData.account == 'blacklisted') {
                        userService.showMikeModal()
                    } else if (userData.account != 'registered') {
                        getApp<IAppOption>().showModal({
                            confirmText: 'MODAL_OK',
                            content: 'LOGIN_TO_REPLY',
                            showCancel: false,
                            title: 'LOGIN_MODAL_TITLE',
                        })
                    } else {
                        // send the reply to the api and then instruct the parent page to refresh
                        // Do NOT call the `getReplies` API directly here; let the page handle refreshing
                        reviewService.reply(that.data.art.id, reply, undefined, () => {
                            console.log('Reply sent successfully, attempting to call page.getReview')
                            // after server accepted the reply, ask the page to refresh its reviews list
                            try {
                                let pages = getCurrentPages()
                                console.log('Current pages:', pages.length)
                                if (pages.length > 0) {
                                    let page = pages[pages.length - 1]
                                    console.log('Last page:', page.route || page.__route__)
                                    if (typeof page.getReview === 'function') {
                                        console.log('Calling page.getReview()')
                                        page.getReview()
                                        // clear the input
                                        that.setData({ replyValue: '' })
                                        return
                                    } else {
                                        console.log('page.getReview is not a function')
                                    }
                                } else {
                                    console.log('No pages found')
                                }
                            } catch (e) {
                                console.log('Error calling page.getReview:', e)
                                // ignore and fall back to clearing the input
                            }

                            // Fallback: clear the reply input (avoid calling getReplies API directly)
                            console.log('Fallback: clearing reply input')
                            that.setData({ replyValue: '' })
                        })
                    }
                })
            }
        },
        deleteReply(e) {
            const that = this
            let id = e.currentTarget.dataset.id
            let index = e.currentTarget.dataset.index

            //del from api
            reviewService.deleteReply(that.data.art.id, id)

            //del from app
            that.data.art.replies.splice(index, 1)
            that.setData({
                art: that.data.art
            })
        },
        moderationReply(e) {
            let id = e.currentTarget.dataset.id
            reviewService.moderationReply(id, () => {
                let pages = getCurrentPages()
                let page = pages[pages.length - 1]

                if (page.route.includes('moderation')) {
                    page.getModeration()
                } else {
                    if (pages.length > 0) {
                        let page = pages[pages.length - 1]
                        if (typeof page.getReview === 'function') {
                            page.getReview()
                        }
                    } else {
                        getApp<IAppOption>().refresh()
                    }
                }
            })
        },
        vote() {
            this.data.art.voted = this.data.art.voted == 1 ? 0 : 1
            reviewService.vote(this.data.art.id, this.data.art.voted, res => {
                if (res) {
                    if (this.data.art.voted) {
                        this.data.art.votes++
                    } else {
                        this.data.art.votes--
                    }
                    this.setData({
                        art: this.data.art
                    })
                }
            })
        }
    },

    ready() {
        const that = this
        userService.getUser(function (userData) {
            if (that.data.art && typeof that.data.art === 'object') {
                that.data.art.isAdmin = userData.isAdmin
                that.setData({
                    user: userData,
                    art: that.data.art
                })
            }
        })
    }
})