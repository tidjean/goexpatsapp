import * as userService from '../../services/userService';
import * as reviewService from '../../services/reviewService';
import * as l from '../../services/languageService';
let app = getApp<IAppOption>()

interface MediaReview {
    type: string;
    src: string;
}

Component({
    /**
     * Component properties
     */
    properties: {
        lid: Number,
        review: Boolean,
    },

    /**
     * Component initial data
     */
    data: {
        login: false,
        lid: 0,
        review: false,
        occuped: false,
        medias: [] as MediaReview[],
        user: <User>{},
        commentAI: '',
        data: {
            rid: 0,
            id: 0,
            comment: '',
            review: false,
            ref: {
                id: 0
            },
            rating: 0,
            average_price: ''
        },
        ln: {}
    },

    /**
     * Component methods
     */
    methods: {
        changeText(e: WechatMiniprogram.Input) {
            //test if user is not NoPermission

            const currentUser = userService.getUserAsync ? userService.getUserAsync() : null;
            if (currentUser && currentUser.account == 'noPermission') {
                app.loading(false)
                this.setData({ login: true })
                return
            }
            this.data.data.comment = e.detail.value
            this.setData({
                data: this.data.data
            })
        },
        changeTextAI(e: WechatMiniprogram.Input) {
            const commentAI = e.detail.value
            this.setData({
                commentAI
            })
        },
        next1() {
            const that = this
            app.loading()
            let data = this.data.data
            data.review = this.data.review
            data.ref = {
                id: this.data.lid
            }

            const currentUser = userService.getUserAsync ? userService.getUserAsync() : null;
            if (currentUser && currentUser.account == 'blacklisted') {
                userService.showMikeModal()
            } else {
                if (typeof data.comment != 'undefined' && data.comment != '') {
                    //TODO remove the test of user when the call of api OpenAI is validated
                    // if (that.data.user.isAdmin) {
                    //     reviewService.getReviewAI(that.data.data.comment, this.data.lid, (res: any) => {
                    //         that.setData({
                    //             commentAI: res
                    //         })
                    //         reviewService.postReview(data, (res: any) => {
                    //             data.rid = res
                    //             data.id = res
                    //             that.setData({
                    //                 showModalMedia: true,
                    //                 data
                    //             })
                    //             app.loading(false)
                    //         })
                    //     });
                    // } else {
                    reviewService.postReview(data, (res: any) => {
                        data.rid = res
                        data.id = res
                        that.setData({
                            showModalMedia: true,
                            data
                        })
                        app.loading(false)
                    })
                    // }
                } else {
                    app.loading(false)
                    app.showModal({
                        title: "MODAL_ERROR",
                        content: "MODAL_REVIEW_EMPTY",
                        showCancel: false,
                        confirmText: "MODAL_OK",
                    })
                }
            }
        },
        next2(e: WechatMiniprogram.TouchEvent) {
            const that = this
            app.loading()
            let data = this.data.data
            if (e.currentTarget.dataset.ai == 1) {
                data.comment = this.data.commentAI
            }
            
            // Ajouter les médias aux données avant l'envoi
            data.medias = this.data.medias
            
            wx.setStorageSync('medias', this.data.medias)
            reviewService.postReview(data, () => {
                that.pass()
                app.loading(false)
            })
        },
        pass() {
            this.setData({
                showModalMedia: false,
                data: {
                    rid: 0,
                    id: 0,
                    comment: '',
                    review: false,
                    ref: {
                        id: 0
                    },
                    rating: 0,
                    average_price: ''
                },
                medias: [],
            })
            let pages = getCurrentPages()
            let page = pages[pages.length - 1]
            page.getReview()
        },
        selectMedia() {
            const that = this
            // Mark that the app is opening the native media picker so pages
            // can avoid reloading when onShow fires after the picker returns.
            try {
                const g = getApp()
                g._choosingMedia = true
                g._lastChoosingMedia = Date.now()
            } catch (e) {}

            wx.chooseMedia({
                count: 9 - this.data.medias.length,
                mediaType: ['image', 'video'],
                sizeType: ['original', 'compressed'],
                sourceType: ['album', 'camera'],
                success(res) {
                    res.tempFiles.forEach(file => {
                        let media: MediaReview = {
                            type: res.type,
                            src: file.tempFilePath
                        }
                        that.data.medias.push(media);
                    });
                    that.setData({
                        medias: that.data.medias
                    })
                }
                ,
                complete() {
                    // Clear the choosing flag shortly after returning.
                    try {
                        const g = getApp()
                        g._choosingMedia = false
                        // keep timestamp for a few seconds for safety checks
                        setTimeout(() => { try { g._lastChoosingMedia = 0 } catch (e) {} }, 3500)
                    } catch (e) {}
                }
            })
        },
        bindchangeStars(e: any) {
            const that = this
            that.data.data.rating = e.detail
            that.setData({
                data: that.data.data
            })
        },
        changePrice(e: WechatMiniprogram.Input) {
            const that = this
            that.data.data.average_price = e.detail.value
            that.setData({
                data: that.data.data
            })
        },
    },
    ready() {
        const that = this
        that.setData({
            ln: {
                review: "REVIEW_WRITE_REVIEW",
                comment: "REVIEW_WRITE_COMMENT",
                ADDLISTING_AVERAGE_PRICE: "ADDLISTING_AVERAGE_PRICE",
            }
        })
        if (typeof that.data.ln === 'object') {
            Object.entries(that.data.ln).map(item => {
                l._t(item[1] as string, r => {
                    let ln: { [key: string]: any } = that.data.ln
                    ln[item[0]] = r
                    this.setData({
                        ln
                    })
                })
            })
        }

        userService.getUser(user => {
            that.setData({
                user
            })
        })

        return new Promise(() => {
            let text = (that.data.ln as { comment: string }).comment;
            let textArray = text.split('');
            let countText = textArray.length;

            function t(index: number) {

                that.setData({
                    placeholder: text.slice(0, index + 1)
                })
                let time = 70 + Math.floor((Math.random() * 100) + 1)
                setTimeout(() => {
                    i++
                    if (i == countText) {
                        i = 0
                        setTimeout(() => {
                            t(0)
                        }, 1000);
                    } else {
                        t(i)
                    }
                }, time)
            }
            let i = 0
            t(i)
        });
    }
})