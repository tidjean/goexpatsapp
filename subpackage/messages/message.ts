// Converted from JS to TS
// TODO: Add proper TypeScript types

var messageService = require('../../services/messageService.js')
var listingService = require('../../services/listingService.js')
var user = require('../../services/userService')
const languageServiceMsg = require('../../services/languageService.js')
import { normalizeMediaUrl } from '../../utils/media'

Page({

    /**
     * Page initial data
     */
    data: {
        CustomBar: getApp<IAppOption>().globalData.CustomBar,
        messages: [],
        message: "",
        doInterval: true,
        displayShare: false,
        showNoNotification: false,
        version: Math.floor((Math.random() * 100) + 1),
        // WebSocket listener reference for cleanup
        stopWebSocketListener: null as any
    },
    changeMessage(e) {
        this.setData({
            message: e.detail.value
        })
    },
    send() {
        var that = this
        var message = this.data.message
        var uid = this.data.uid

        wx.showNavigationBarLoading({})

        this.setData({
            message: '',
            messages: this.data.messages
        })

        wx.requestSubscribeMessage({
            tmplIds: [getApp<IAppOption>().globalData.subscription['message']]
        })

        wx.getSetting({
            withSubscriptions: true,
            success(res) {
                if (res.subscriptionsSetting.mainSwitch == false || (typeof res.subscriptionsSetting[getApp<IAppOption>().globalData.subscription['message']] != 'undefined' && res.subscriptionsSetting[getApp<IAppOption>().globalData.subscription['message']] == 'reject')) {
                    that.setData({
                        showNoNotification: true
                    })
                } else {
                    that.setData({
                        showNoNotification: false
                    })
                }
            }
        })

        // Use synchronous cached user to avoid race and modal when already logged in
        const currentUser = user.getUserAsync ? user.getUserAsync() : null;
        if (!user.isLoggedIn()) {
            that.setData({ login: true })
            return
        }

        this.data.messages.push({
            message,
            type: 'text',
            doInterval: false,
            profile: "sender",
            user: {
                userImg: (currentUser && currentUser.userImg) ? currentUser.userImg : ''
            }
        })
        that.setData({ messages: that.data.messages })

        wx.hideNavigationBarLoading({})

        wx.pageScrollTo({
            scrollTop: 9999999,
            duration: 300
        })

        messageService.sendMessage(uid, message, r => {
            that.setData({
                doInterval: true,
            })
        })
    },
    copyMessage(e) {
        wx.setClipboardData({
            data: e.currentTarget.dataset.message,
        })
    },
    sendMike() {
        var that = this
        that.setData({
            message: "#mike"
        })
        that.send()

        that.setData({
            message: "MESSAGE_AFTER_SEND_QRCODE"
        })
        that.send()
    },
    share() {
        this.setData({
            displayShare: true
        })
    },
    openImg(e) {
        wx.previewImage({
            urls: [e.currentTarget.dataset.img],
        })
    },
    closeShare() {
        this.setData({
            displayShare: false
        })
    },
    search(e) {
        var that = this
        listingService.search(e.detail.value, results => {
            var r = results['places'].concat(results['events']).concat(results['classifieds']).concat(results['articles'])
            that.setData({
                results: r,
                query: e.detail.value
            })
        })
    },
    selectListing(e) {
        var that = this
        var item = e.currentTarget.dataset.val
        that.setData({
            message: "#share-" + item.id,
            displayShare: false
        })
        that.send()
    },
    goShare(e) {
        var lid = e.currentTarget.dataset.id
        getApp<IAppOption>().navigate2({
            url: "/pages/page/go?id=" + lid
        })
    },
    /**
     * Lifecycle function--Called when page load
     */
    onLoad(options) {
        var that = this

        wx.hideShareMenu({})

        // Prefer synchronous auth check
        const currentUser = user.getUserAsync ? user.getUserAsync() : null;
        if (!user.isLoggedIn()) {
            that.setData({ login: true })
        } else {
                // Resolve a usable uid from multiple possible option keys
                const app = getApp<IAppOption>()
                const defaultImg = normalizeMediaUrl()
                const targetUid = options.uid || options.uid_receiver || options.userId || options.senderId || options.id || options.to || options.from || options.user || '';

                if (!targetUid) {
                    console.warn('Message page opened without uid in options:', options)
                    // Avoid calling API with undefined uid; initialize page with empty messages and default receiver
                    that.setData({
                        isAdmin: (currentUser && currentUser.isAdmin) ? currentUser.isAdmin : false,
                        messages: [],
                        receiver: {
                            uid: '',
                            name: 'User',
                            userImg: defaultImg,
                            city: ''
                        },
                        uid: ''
                    })
                    return
                }

                messageService.getConversation(targetUid, messages => {
                    // Ensure messages is always an array and guard access to [0]
                    const safeMessages = Array.isArray(messages) ? messages : []

                    // Normalize receiver object: the API may use different field names (name/username/nickname, userImg/avatar)
                    const rawReceiver = (safeMessages.length > 0 && safeMessages[0] && safeMessages[0].user) ? safeMessages[0].user : null
                    
                    // rawReceiver normalized and safeMessages are available for debugging when needed
                    
                    const app = getApp<IAppOption>()
                    const defaultImg = normalizeMediaUrl()
                    
                    // If no rawReceiver, create a placeholder with uid from URL param
                    const receiver = (rawReceiver ? {
                        uid: rawReceiver.uid || rawReceiver.id || rawReceiver.userId || options.uid || '',
                        name: rawReceiver.name || rawReceiver.username || rawReceiver.nickname || rawReceiver.nickName || 'User',
                        userImg: rawReceiver.userImg || rawReceiver.avatar || rawReceiver.userImage || defaultImg,
                        city: rawReceiver.city || rawReceiver.cityDisplay || ''
                    } : {
                        uid: options.uid || '',
                        name: 'User',
                        userImg: defaultImg,
                        city: ''
                    })

                    that.setData({
                        isAdmin: (currentUser && currentUser.isAdmin) ? currentUser.isAdmin : false,
                        messages: safeMessages,
                        receiver: receiver,
                        uid: targetUid
                    })
                    wx.pageScrollTo({
                        scrollTop: 9999999,
                        duration: 300
                    })

                    // Start polling for new messages every 3 seconds
                    if (that.data.doInterval) {
                        that.startPolling(targetUid);
                    }
                })
            }
    },
    
    /**
     * Start polling for new messages
     */
    startPolling(uid: string) {
        const that = this;
        
        // Clear existing interval if any
        if (this.data.stopWebSocketListener) {
            clearInterval(this.data.stopWebSocketListener);
        }
        
        const intervalId = setInterval(() => {
            if (!that.data.doInterval) return;
            
            messageService.getConversation(uid, (messages: any[]) => {
                const safeMessages = Array.isArray(messages) ? messages : [];
                
                // Only update if we have new messages
                if (safeMessages.length > that.data.messages.length) {
                    that.setData({
                        messages: safeMessages
                    });
                    
                    wx.pageScrollTo({
                        scrollTop: 9999999,
                        duration: 300
                    });
                }
            });
        }, 3000);
        
        // Store interval ID in the same variable we used for WebSocket listener
        // to minimize code changes
        that.setData({
            stopWebSocketListener: intervalId
        });
        
        console.log('[Message Page] Polling started (3s interval)');
    },

    /**
     * Lifecycle function--Called when page is initially rendered
     */
    onReady() { },

    /**
     * Lifecycle function--Called when page show
     */
    onShow() {

    },

    /**
     * Lifecycle function--Called when page hide
     */
    onHide() {
        this.setData({
            doInterval: false
        })
    },

    /**
     * Lifecycle function--Called when page unload
     */
    onUnload() {
        this.setData({
            doInterval: false
        })
        
        // Stop polling when leaving page
        if (this.data.stopWebSocketListener) {
            clearInterval(this.data.stopWebSocketListener)
            console.log('[Message Page] Polling stopped')
        }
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