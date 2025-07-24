// Converted from JS to TS
// TODO: Add proper TypeScript types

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
                this.setData({
                    currentListingId: typeof newVal === 'number' ? newVal : 0
                });
            }
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    
    data: {
        currentListingId: 0,
        currentMedias: [] as any[]
    },
    methods: {
        addMedia() {
            console.log('changeComponant')
            // Déclencher l'événement add pour notifier le parent
            this.triggerEvent('add', {});
        },
        viewImage(e: any) {
            const item = e.currentTarget.dataset.i;
            this.triggerEvent('viewimage', { item });
        },
        delImg(e: any) {
            const index = e.currentTarget.dataset.i;
            // Créer une copie du tableau sans l'élément supprimé
            const updatedMedias = [...this.data.currentMedias];
            updatedMedias.splice(index, 1);
            
            // Mettre à jour les données locales
            this.setData({
                currentMedias: updatedMedias
            });
            
            // Déclencher l'événement change pour notifier le parent
            this.triggerEvent('change', {
                field: 'medias',
                action: 'delete',
                value: updatedMedias,
                deletedIndex: index
            });
            
            // Garder l'ancien événement pour la compatibilité
            this.triggerEvent('delimg', { index });
        }
    }
});
