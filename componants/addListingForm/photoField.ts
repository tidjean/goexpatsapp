// Converted from JS to TS
// TODO: Add proper TypeScript types
import * as mediaService from '../../services/mediaService'

// Composant réutilisable pour les photos
Component({
    properties: {
        value: {
            type: Array,
            value: [],
            observer: function(newVal) {
                this.setData({
                    currentMedias: newVal || []
                });
            }
        },
        medias: {
            type: Array,
            value: [],
            observer: function(newVal) {
                // Garder la compatibilité avec l'ancienne propriété
                if (!this.data.value || this.data.value.length === 0) {
                    this.setData({
                        currentMedias: newVal || []
                    });
                }
            }
        },
        listingId: {
            type: Number,
            value: 0,
            observer: function(newVal) {
                const id = typeof newVal === 'number' ? newVal : 0;
                this.setData({
                    currentListingId: id
                }, () => {
                    // If an addMedia was queued while waiting for an id, process it now
                    try {
                        if (id > 0 && this.data.pendingAdd) {
                            this.setData({ pendingAdd: false }, () => {
                                if (typeof this.addMedia === 'function') {
                                    // call addMedia after a short defer to avoid re-entrancy issues
                                    setTimeout(() => {
                                        this.addMedia();
                                    }, 50);
                                }
                            });
                        }
                    } catch (e) {
                        // ignore observer errors
                    }
                });
            }
        },
        reviewId: {
            type: Number,
            value: 0,
            observer: function(newVal) {
                this.setData({
                    currentReviewId: typeof newVal === 'number' ? newVal : 0
                });
            }
        },
        type: {
            type: String,
            value: 'listing'
        },
        autoUpload: {
            type: Boolean,
            value: true
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    
    data: {
        currentListingId: 0,
        currentReviewId: 0,
        currentMedias: [] as any[],
        uploading: false,
        pendingAdd: false
    },
    methods: {
        addMedia() {
            // If we don't yet have a listing id, queue the add action
            if (!this.data.currentListingId || this.data.currentListingId <= 0) {
                this.setData({ pendingAdd: true });
                wx.showToast({ title: 'Enregistrement en cours...', icon: 'none', duration: 1000 });
                return;
            }

            const that = this;
            wx.chooseMedia({
                count: 9,
                mediaType: ['image'],
                sourceType: ['album', 'camera'],
                success: function(res) {
                    const files = res.tempFiles;
                    
                    if (that.properties.autoUpload) {
                        that.uploadPhotos(files);
                    } else {
                        // Juste ajouter les photos temporaires pour prévisualisation
                        const newMedias = [...that.data.currentMedias];
                        files.forEach(file => {
                            newMedias.push({
                                tempFilePath: file.tempFilePath,
                                isTemp: true
                            });
                        });
                        that.setData({ currentMedias: newMedias });
                        that.triggerEvent('change', { value: newMedias });
                    }
                },
                fail: function(error) {
                    wx.showToast({
                        title: 'Erreur lors de la sélection',
                        icon: 'error'
                    });
                }
            });
        },

        uploadPhotos(files) {
            const that = this;
            
            if (!files || files.length === 0) {
                return;
            }

            // Vérifier que les paramètres essentiels sont présents
            if (!this.data.currentListingId || this.data.currentListingId <= 0) {
                console.error('photoField: currentListingId is missing or invalid:', this.data.currentListingId);
                wx.showToast({
                    title: 'ID de listing manquant',
                    icon: 'error'
                });
                return;
            }

            this.setData({ uploading: true });

            // Ajouter les photos temporaires pour prévisualisation immédiate
            const tempMedias = [...this.data.currentMedias];
            files.forEach(file => {
                tempMedias.push({
                    tempFilePath: file.tempFilePath,
                    isTemp: true,
                    uploading: true
                });
            });
            this.setData({ currentMedias: tempMedias });

            // Convertir les files en array de chemins
            const filePaths = files.map(file => file.tempFilePath);

            console.log('photoField: Uploading media', {
                listingId: this.data.currentListingId,
                reviewId: this.data.currentReviewId,
                type: this.properties.type,
                fileCount: filePaths.length,
                filePaths: filePaths
            });

            // Uploader les photos
            mediaService.queueAddMedia(
                this.data.currentListingId, // listing ID
                this.data.currentReviewId, // rid (review ID)
                this.properties.type, // type de listing
                filePaths, // array des chemins de fichiers
                0, // index de départ
                () => {
                    console.log('photoField: Upload callback executed');
                    // Les nouvelles photos seront récupérées via l'observer ou un événement parent
                    that.setData({ 
                        uploading: false 
                    });
                    that.triggerEvent('uploaded', { filePaths: filePaths });
                    // Récupérer la liste mise à jour des médias
                    that.getMediaList();
                    wx.showToast({
                        title: 'Photos uploadées',
                        icon: 'success'
                    });
                }
            );
        },

        viewImage(e: any) {
            const index = e.currentTarget.dataset.i;
            const media = this.data.currentMedias[index];
            
            if (media.tempFilePath) {
                // Photo temporaire
                wx.previewImage({
                    urls: [media.tempFilePath],
                    current: media.tempFilePath
                });
            } else if (media.url) {
                // Photo uploadée
                wx.previewImage({
                    urls: [media.url],
                    current: media.url
                });
            }
            
            // Garder l'ancien événement pour la compatibilité
            this.triggerEvent('viewimage', { item: media });
        },

        delImg(e: any) {
            const that = this;
            const index = e.currentTarget.dataset.i;
            const media = this.data.currentMedias[index];
            
            wx.showModal({
                title: 'Confirmer',
                content: 'Voulez-vous supprimer cette photo ?',
                success: function(res) {
                    if (res.confirm) {
                        if (media.isTemp || !media.id) {
                            // Photo temporaire, juste la supprimer de la liste
                            that.removeMediaAtIndex(index);
                        } else {
                            // Photo uploadée, la supprimer du serveur
                            that.deleteMediaFromServer(media, index);
                        }
                    }
                }
            });
        },

        removeMediaAtIndex(index) {
            const updatedMedias = [...this.data.currentMedias];
            updatedMedias.splice(index, 1);
            
            this.setData({
                currentMedias: updatedMedias
            });
            
            this.triggerEvent('change', {
                field: 'medias',
                action: 'delete',
                value: updatedMedias,
                deletedIndex: index
            });
            
            // Garder l'ancien événement pour la compatibilité
            this.triggerEvent('delimg', { index });
        },

        deleteMediaFromServer(media, index) {
            const that = this;
            
            if (!media.id) {
                that.removeMediaAtIndex(index);
                return;
            }

            mediaService.deletedMedia(media.id, function() {
                // Succès: supprimer de la liste
                that.removeMediaAtIndex(index);
                that.triggerEvent('deleted', { media: media });
                
                wx.showToast({
                    title: 'Photo supprimée',
                    icon: 'success'
                });
            });
        },

        getMediaList() {
            const that = this;
            const listingId = this.data.currentListingId;
            const reviewId = this.data.currentReviewId;
            
            if (!listingId || listingId <= 0) {
                return;
            }
            
            mediaService.getMediaList(listingId, reviewId, function(mediaList) {
                const medias = mediaList || [];
                that.setData({
                    currentMedias: medias
                });
                that.triggerEvent('change', { value: medias });
            });
        }
    },
    ready() {
        if (this.data.currentListingId > 0) {
            this.getMediaList();
        }
    }
});
