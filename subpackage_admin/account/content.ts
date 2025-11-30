// Converted from JS to TS
import { userService } from '../../services/userService'

type ContentPageOptions = {
    id?: number | string,
    content?: 'content' | 'favorite'
}

type ContentEntries = {
    places: PlaceDef[],
    events: EventDef[],
    articles: ArticleDef[],
    classifieds: ClassifiedDef[],
    reviews: ReviewDef[],
    tickets: TicketDef[]
}

type ContentPayload = {
    entries?: ContentEntries,
    favorites?: ContentEntries,
    user?: User
}

const createEmptyEntries = (): ContentEntries => ({
    places: [],
    events: [],
    articles: [],
    classifieds: [],
    reviews: [],
    tickets: []
})

Page({

    /**
     * Page initial data
     */
    data: {
        entries: false,
        activeNames: [],
        user: null
    },
    onChangeAccordion(e: WechatMiniprogram.CustomEvent<Array<string | number>>) {
        this.setData({
            activeNames: e.detail,
        });
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options: ContentPageOptions) {
        const that = this

        const normalizeEntries = (payload: ContentPayload): ContentEntries => {
            // API sometimes returns the list under `entries` (favorites response)
            // and sometimes under `favorites` (older shape). Accept both.
            const selectedEntries = options.content === 'content'
                ? payload.entries
                : (payload.favorites || payload.entries)
            return {
                ...createEmptyEntries(),
                ...(selectedEntries || {})
            }
        }

        const getContent = (id: number) => {
            console.log('Loading content for user ID:', id, 'with content type:', options.content)
            if (options.content === 'favorite') {
                that.setData({ entries: createEmptyEntries() })
                userService.getFavorites((rEntries: ContentPayload = {}) => {
                    // Guard against undefined API responses - set safe defaults
                    const payload = rEntries || {}
                    const entries = normalizeEntries(payload)
                    const user = payload.user || null

                    that.setData({
                        entries,
                        user
                    })
                })
            } else {
                that.setData({ entries: false })
                userService.getContent(id, (rEntries: ContentPayload = {}) => {
                    // Guard against undefined API responses - set safe defaults
                    const payload = rEntries || {}
                    const entries = normalizeEntries(payload)
                    const user = payload.user || null

                    that.setData({
                        entries,
                        user
                    })
                })
            }
        }

        const numericId = typeof options.id !== 'undefined' ? Number(options.id) : undefined

        if (typeof numericId !== 'undefined' && numericId > 0) {
            getContent(numericId)
        } else {
            userService.getUser((userData: User) => {
                getContent(userData.uid)
            })
        }

    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() {

    },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {

    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {

    },

    /**
     * Page event handler function--Called when user drop down
     */
    onPullDownRefresh() {

    },

    /**
     * Called when page reach bottom
     */
    onReachBottom() {

    },

    /**
     * Called when user click on the top right corner to share
     */
    onShareAppMessage() {

    }
})
