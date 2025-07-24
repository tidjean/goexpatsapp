import * as placeService from '../../services/placeService';

// Composant réutilisable pour le champ tags principaux
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function(newVal, oldVal) {
                // Seulement si c'est un vrai changement de tag principal
                if (newVal !== oldVal && newVal !== this.data.selectedValue) {
                    this.initializeComponent();
                }
            }
        },
        mainTags: {
            type: Array,
            value: [],
            observer: function(newVal, oldVal) {
                // Seulement si on a des mainTags et qu'on n'a pas encore initialisé
                if (newVal && newVal.length > 0 && !this.data.selectedMainTag && this.data.selectedValue) {
                    this.initializeComponent();
                }
            }
        },
        subTags: {
            type: Array,
            value: [],
        },
        displayValue: {
            type: String,
            value: ''
        },
        showModal: {
            type: Boolean,
            value: false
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
        selectedValue: '',
        selectedMainTag: null as any,
        selectedSubTags: [] as any[],
        localSubTags: [] as any[] // Version locale des sous-tags pour l'affichage
    },
    
    methods: {
        // Initialiser le composant avec les valeurs actuelles
        initializeComponent() {
            console.log('MainTagsField - initializeComponent called');
            console.log('MainTagsField - properties.value:', this.properties.value);
            console.log('MainTagsField - properties.mainTags:', this.properties.mainTags);
            console.log('MainTagsField - data.selectedValue:', this.data.selectedValue);
            
            // Synchroniser selectedValue avec la propriété value
            if (this.properties.value !== this.data.selectedValue) {
                this.setData({
                    selectedValue: this.properties.value || ''
                });
                console.log('MainTagsField - selectedValue updated to:', this.properties.value);
            }
            
            // Mettre à jour la sélection si nécessaire
            this.updateSelectedFromValue();
        },
        
        // Mettre à jour la sélection basée sur la valeur et les mainTags
        updateSelectedFromValue() {
            console.log('MainTagsField - updateSelectedFromValue called');
            console.log('MainTagsField - selectedValue:', this.data.selectedValue);
            console.log('MainTagsField - mainTags:', this.properties.mainTags);
            
            if (this.data.selectedValue && this.properties.mainTags && this.properties.mainTags.length > 0) {
                const selectedTag = this.properties.mainTags.find((tag: any) => tag.value === this.data.selectedValue);
                console.log('MainTagsField - selectedTag found:', selectedTag);
                
                if (selectedTag && selectedTag !== this.data.selectedMainTag) {
                    // Initialiser les sous-tags locaux avec l'état des propriétés ou conserver l'état existant
                    const localSubTags = selectedTag.subTags ? [...selectedTag.subTags] : [];
                    const initialSelectedSubTags = this.data.selectedSubTags.length === 0 ? 
                        localSubTags.filter((subTag: any) => subTag.checked) : 
                        this.data.selectedSubTags;
                    
                    console.log('MainTagsField - About to set localSubTags:', localSubTags);
                    console.log('MainTagsField - selectedTag.subTags:', selectedTag.subTags);
                    
                    this.setData({
                        selectedMainTag: selectedTag,
                        selectedSubTags: initialSelectedSubTags,
                        localSubTags: localSubTags
                    });
                    
                    console.log('MainTagsField - localSubTags set:', localSubTags);
                    console.log('MainTagsField - selectedSubTags set:', initialSelectedSubTags);
                    
                    this.updateDisplayValue();
                } else {
                    console.log('MainTagsField - No selectedTag found or same as current');
                }
            } else {
                console.log('MainTagsField - Conditions not met for updateSelectedFromValue');
            }
        },
        
        // Afficher la modale de sélection des tags principaux
        showMainTags() {
            const that = this;
            placeService.getTags((tags: any) => {
                // Marquer le tag sélectionné si il y en a un
                if (that.data.selectedValue) {
                    tags.forEach((tag: any) => {
                        if (tag.value === that.data.selectedValue) {
                            tag.checked = true;
                        }
                    });
                }
                
                console.log('MainTagsField - showMainTags loaded tags:', tags);
                
                // Déclencher les événements pour que le parent mette à jour les propriétés
                that.triggerEvent('maintagschange', { value: tags });
                that.triggerEvent('showmodalchange', { value: true });
            });
        },
        
        // Gérer le changement de sélection du tag principal
        onMainTagChange(e: WechatMiniprogram.RadioGroupChange) {
            const selectedValue = e.detail.value;
            const selectedTag = this.properties.mainTags.find((tag: any) => tag.value === selectedValue);
            
            if (selectedTag) {
                this.setData({
                    selectedValue: selectedValue,
                    selectedMainTag: selectedTag,
                    selectedSubTags: [] // Reset sub tags when main tag changes
                });
                
                // Déclencher les événements pour mettre à jour les propriétés du parent
                this.triggerEvent('subtagschange', { value: selectedTag.subTags || [] });
                this.updateDisplayValue();
                this.triggerChange();
            }
        },
        
        // Gérer la sélection des sous-tags
        onSubTagSelect(e: WechatMiniprogram.BaseEvent) {
            const index = e.currentTarget.dataset.vindex;
            const localSubTags = [...this.data.localSubTags];
            
            if (typeof localSubTags[index].checked === 'undefined') {
                localSubTags[index].checked = true;
            } else {
                localSubTags[index].checked = !localSubTags[index].checked;
            }
            
            // Mettre à jour la liste des sous-tags sélectionnés
            const selectedSubTags = localSubTags.filter((tag: any) => tag.checked);
            
            this.setData({
                localSubTags: localSubTags,
                selectedSubTags: selectedSubTags
            });
            
            // Déclencher l'événement pour mettre à jour les subTags du parent
            this.triggerEvent('subtagschange', { value: localSubTags });
            
            // Mettre à jour l'affichage et déclencher le changement principal
            this.updateDisplayValue();
            this.triggerChange();
        },
        
        // Mettre à jour la valeur affichée
        updateDisplayValue() {
            let displayValue = '';
            
            if (this.data.selectedMainTag) {
                displayValue = this.data.selectedMainTag.text;
                
                if (this.data.selectedSubTags.length > 0) {
                    const subTagsText = this.data.selectedSubTags.map((tag: any) => tag.text).join(', ');
                    displayValue += ` (${subTagsText})`;
                }
            }
            
            // Déclencher l'événement seulement si la valeur a changé
            if (displayValue !== this.properties.displayValue) {
                this.triggerEvent('displayvaluechange', { value: displayValue });
            }
        },
        
        // Déclencher l'événement de changement vers le parent
        triggerChange() {
            const value = {
                mainTag: this.data.selectedMainTag,
                subTags: this.data.selectedSubTags,
                mainTagValue: this.data.selectedValue
            };
            
            this.triggerEvent('change', {
                field: 'mainTags',
                value: value,
                displayValue: this.properties.displayValue
            });
        },
        
        // Fermer la modale
        closeModal() {
            this.triggerEvent('showmodalchange', { value: false });
        }
    },
    
    ready() {
        console.log('MainTagsField - ready() called');
        // Initialiser le composant au chargement
        this.initializeComponent();
        
        // Si on a une valeur mais pas de mainTags, essayer de les charger
        if (this.properties.value && (!this.properties.mainTags || this.properties.mainTags.length === 0)) {
            console.log('MainTagsField - Value exists but no mainTags, trying to load them');
            this.showMainTags();
        }
    }
});
