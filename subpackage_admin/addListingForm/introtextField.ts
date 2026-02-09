import * as userService from '../../services/userService';
import { mediaService } from '../../services/mediaService';
const app = getApp<IAppOption>()


// Composant réutilisable pour le champ introtext
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function(newVal) {
                const nextValue = newVal || '';
                if (this.editorCtx && typeof this.editorCtx.setContents === 'function' &&
                    nextValue !== this.data.currentEditorContent) {
                    this.editorCtx.setContents({
                        html: nextValue
                    });
                    this.setData({
                        currentEditorContent: nextValue
                    });
                }
            }
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        }
    },
    data: {
        typing: false,
        basicEditor: false,
        isAdmin: false,
        editorCtx: <any>{},
        currentEditorContent: ''
    },
    methods: {
        updateKeyboardHeight(height: number, source: string) {
            if (typeof height !== 'number') return;
            try {
                const app = getApp<IAppOption>();
                if (app && app.globalData) {
                    app.globalData.keyboardHeight = height;
                    app.globalData.keyboardHeightAt = Date.now();
                }
            } catch (e) {
                // noop
            }
            this.triggerEvent('keyboardheight', { height, source }, { bubbles: true, composed: true });
        },
        handleChange(e: any) {
            //change the typing value
            this.setData({
                typing: e.detail.value !== ''
            });

            this.triggerEvent('change', {
                field: 'introtext',
                value: e.detail.value,
                originalEvent: e
            });
        },
        editor(e: WechatMiniprogram.SwitchChange) {
            const that = this
            let v = e.detail.value
            that.setData({
                basicEditor: !v
            })
        },
        onEditorFocus(e: any) {
            const height = e && e.detail && typeof e.detail.height === 'number' ? e.detail.height : 0;
            if (height > 0) {
                this.updateKeyboardHeight(height, 'editorFocus');
            }
        },
        onEditorBlur() {
            this.updateKeyboardHeight(0, 'editorBlur');
        },
        
        ////////EDITOR
    onEditorReady() {
        const that = this
        this.createSelectorQuery().select('#editor').context(function (res) {
            if (res && res.context) {
                that.editorCtx = res.context
                
                // Initialiser avec la valeur actuelle
                const currentValue = that.data.value || '';
                if (currentValue) {
                    that.editorCtx.setContents({
                        html: currentValue
                    });
                    that.setData({
                        currentEditorContent: currentValue
                    });
                }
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
                let s = wx.getStorageSync('dataPost')

                let lid = 0
                let rid = 0
                let type = 'listing'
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
        
        // Méthode pour gérer les changements de contenu HTML
        changeDescHTML(e: any) {
            const newContent = e.detail.html || e.detail.text || '';
            
            // Marquer ce composant comme étant en édition active pour une durée plus longue
            this.setData({
                typing: newContent !== '',
                currentEditorContent: newContent
            });
            
            this.triggerEvent('change', {
                field: 'introtext',
                value: newContent,
                originalEvent: e
            });
        }
    },
    ready() {
        // Récupérer l'utilisateur et vérifier s'il est admin
        userService.getUser((userData) => {
            this.setData({
                basicEditor: false,
                isAdmin: userData?.isAdmin || false
            });
        });
    }
})
