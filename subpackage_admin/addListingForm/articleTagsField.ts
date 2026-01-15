import * as articleService from '../../services/articleService';

// Composant réutilisable pour le champ tags d'articles
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function (newVal, oldVal) {
                console.log('ArticleTagsField observer - newValue:', newVal, 'currentSelected:', this.data.selectedValue);
                // Seulement si c'est un vrai changement de tag
                if (newVal !== oldVal && newVal !== this.data.selectedValue) {
                    this.initializeComponent();
                }
            }
        },
        tags: {
            type: Array,
            value: [],
            observer: function (newVal, oldVal) {
                // Seulement si on a des tags et qu'on n'a pas encore initialisé
                if (newVal && newVal.length > 0 && this.data.selectedValue) {
                    this.initializeComponent();
                }
            }
        },
        ln: {
            type: Object,
            value: {}
        }
    },

    data: {
        selectedValue: '',
        selectedTag: null as any
    },

    methods: {
        // Initialiser le composant avec les valeurs actuelles
        initializeComponent() {
            // Synchroniser selectedValue avec la propriété value
            if (this.properties.value !== this.data.selectedValue) {
                this.setData({
                    selectedValue: this.properties.value || ''
                });
            }

            // Mettre à jour la sélection si nécessaire
            this.updateSelectedFromValue();
        },

        // Mettre à jour la sélection basée sur la valeur et les tags
        updateSelectedFromValue() {
            if (this.data.selectedValue && this.properties.tags && this.properties.tags.length > 0) {
                const selectedTag = this.properties.tags.find((tag: any) => tag.value === this.data.selectedValue);

                if (selectedTag && selectedTag !== this.data.selectedTag) {
                    this.setData({
                        selectedTag: selectedTag
                    });
                    console.log('ArticleTagsField updateSelectedFromValue - updated selectedTag:', this.data.selectedValue);
                }
            } else {
                // Aucune sélection
                this.setData({
                    selectedTag: null
                });
                console.log('ArticleTagsField updateSelectedFromValue - cleared selection');
            }
        },

        // Gérer le changement de sélection du tag
        onMainTagChange(e: WechatMiniprogram.RadioGroupChange) {
            console.log('ArticleTagsField onMainTagChange - event:', e);
            console.log('ArticleTagsField onMainTagChange - available tags:', this.properties.tags);
            console.log('ArticleTagsField onMainTagChange - tags length:', this.properties.tags ? this.properties.tags.length : 'undefined');
            
            const selectedValue = e.detail.value;
            const selectedTag = this.properties.tags.find((tag: any) => tag.value === selectedValue);

            console.log('ArticleTagsField onMainTagChange - selectedValue:', selectedValue);
            console.log('ArticleTagsField onMainTagChange - selectedTag:', selectedTag);

            if (selectedTag) {
                this.setData({
                    selectedValue: selectedValue,
                    selectedTag: selectedTag
                });

                console.log('ArticleTagsField onMainTagChange - triggering change event');
                this.triggerChange();
            } else {
                console.log('ArticleTagsField onMainTagChange - NO TAG FOUND for value:', selectedValue);
                console.log('ArticleTagsField onMainTagChange - Available values:', this.properties.tags.map((t: any) => t.value));
            }
        },

        // Déclencher l'événement de changement vers le parent
        triggerChange() {
            this.triggerEvent('change', {
                field: 'tag',
                value: this.data.selectedValue
            });
        }
    },

    ready() {
        // Initialiser le composant au chargement
        console.log('ArticleTagsField ready - initial tags:', this.properties.tags);
        console.log('ArticleTagsField ready - initial value:', this.properties.value);
        this.initializeComponent();
    }
});
