import * as userService from '../../services/userService';
import { mediaService } from '../../services/mediaService';
const app = getApp<IAppOption>()


// Composant réutilisable pour le champ introtext
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function(newVal, oldVal) {
                // Mise à jour simple des données d'affichage seulement
                this.setData({
                    inputValue: newVal || ''
                });
                // AUCUNE synchronisation automatique de l'éditeur ici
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
    methods: {
        handleChange(e: any) {
            // Marquer comme étant en édition active pour l'éditeur basique aussi
            this.setData({
                isActivelyEditing: true
            });
            
            this.triggerEvent('change', {
                field: 'introtext',
                value: e.detail.value,
                originalEvent: e,
                sourceComponentId: this.dataset.componentId || 'unknown'
            });
            
            // Remettre le flag à false après un délai plus long
            setTimeout(() => {
                this.setData({
                    isActivelyEditing: false
                });
            }, 500);
        },
        editor(e: WechatMiniprogram.SwitchChange) {
            var that = this
            var v = e.detail.value
            that.setData({
                basicEditor: !v
            })
        },
        
        ////////EDITOR
    onEditorReady() {
        const that = this
        this.createSelectorQuery().select('#editor').context(function (res) {
            if (res && res.context) {
                that.editorCtx = res.context
                
                // Initialiser avec la valeur actuelle
                const currentValue = that.data.value || that.data.inputValue || '';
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
        
        // Méthode pour synchroniser manuellement le contenu depuis l'extérieur
        syncContent(newContent: string, respectEditingFlag: boolean = true) {
            // Si respectEditingFlag est false, on force la synchronisation
            if (respectEditingFlag && this.data.isActivelyEditing) {
                return; // Ne pas synchroniser si ce composant est en cours d'édition
            }
            
            if (this.editorCtx && newContent !== this.data.currentEditorContent) {
                this.editorCtx.setContents({
                    html: newContent || ''
                });
                this.setData({
                    currentEditorContent: newContent
                });
            }
        },
        
        // Méthode pour gérer les changements de contenu HTML
        changeDescHTML(e: any) {
            const newContent = e.detail.html || e.detail.text || '';
            
            // Marquer ce composant comme étant en édition active pour une durée plus longue
            this.setData({
                isActivelyEditing: true,
                currentEditorContent: newContent
            });
            
            this.triggerEvent('change', {
                field: 'introtext',
                value: newContent,
                originalEvent: e,
                sourceComponentId: this.dataset.componentId || 'unknown' // Identifier la source
            });
            
            // Remettre le flag à false après un délai plus long
            setTimeout(() => {
                this.setData({
                    isActivelyEditing: false
                });
            }, 500); // Augmenté à 500ms
        }
    },

    data: {
        inputValue: '',
        basicEditor: false,
        isAdmin: false,
        editorCtx: <any>{},
        currentEditorContent: '',
        isActivelyEditing: false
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
