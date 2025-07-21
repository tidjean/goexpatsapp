// Converted from JS to TS
// TODO: Add proper TypeScript types

// Nouvelle version du composant réutilisable pour les photos
Component({
    properties: {
        medias: {
            type: Array,
            value: []
        },
        listingId: {
            type: Number,
            value: 0
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    methods: {
        addMedia() {
            this.triggerEvent('addmedia');
        },
        viewImage(e: any) {
            const item = e.currentTarget.dataset.i;
            this.triggerEvent('viewimage', { item });
        },
        delImg(e: any) {
            const index = e.currentTarget.dataset.i;
            this.triggerEvent('delimg', { index });
        }
    }
});
