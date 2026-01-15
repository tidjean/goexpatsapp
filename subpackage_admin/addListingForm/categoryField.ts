import * as classifiedService from '../../services/classifiedService';

// Composant réutilisable pour le champ catégorie
Component({
    properties: {
        value: {
            type: String,
            value: '',
            observer: function(newVal) {
                this.setData({
                    selectedValue: newVal || ''
                });
                // Mettre à jour l'affichage après avoir chargé les catégories
                if (this.data.categories.length > 0) {
                    this.updateDisplayValue();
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
        selectedValue: '',
        displayValue: '',
        showModal: false,
        categories: [] as any[],
        selectedCategory: null as any
    },
    
    methods: {
        // Ouvrir la modale de sélection de catégorie
        openCategoryModal() {
            // Charger les catégories si pas encore fait
            if (this.data.categories.length === 0) {
                this.loadCategories();
            }
            
            this.setData({
                showModal: true
            });
        },
        
        // Charger les catégories depuis le service
        loadCategories() {
            const that = this;
            classifiedService.getCategories((categories: any[]) => {
                that.setData({
                    categories: categories || []
                });
                // Mettre à jour l'affichage après avoir chargé les catégories
                that.updateDisplayValue();
            });
        },
        
        // Sélectionner une catégorie via radio button
        onCategoryChange(e: WechatMiniprogram.RadioGroupChange) {
            const value = e.detail.value;
            const category = this.data.categories.find((cat: any) => 
                cat.value === value || cat.id === value
            );
            
            this.setData({
                selectedValue: value,
                selectedCategory: category || null
            });
            
            this.updateDisplayValue();
            this.triggerChange();
        },
        
        // Sélectionner une catégorie
        selectCategory(e: WechatMiniprogram.BaseEvent) {
            const category = e.currentTarget.dataset.category;
            
            this.setData({
                selectedValue: category.id || category.value || '',
                selectedCategory: category,
                showModal: false
            });
            
            this.updateDisplayValue();
            this.triggerChange();
        },
        
        // Mettre à jour la valeur affichée
        updateDisplayValue() {
            let displayValue = '';
            
            if (this.data.selectedCategory) {
                displayValue = this.data.selectedCategory.name || this.data.selectedCategory.text || '';
            } else if (this.data.selectedValue) {
                // Si on a une valeur mais pas l'objet catégorie, essayer de la trouver
                const category = this.data.categories.find((cat: any) => 
                    cat.id === this.data.selectedValue || cat.value === this.data.selectedValue
                );
                if (category) {
                    displayValue = category.name || category.text || '';
                    this.setData({ selectedCategory: category });
                }
            }
            
            this.setData({
                displayValue: displayValue
            });
        },
        
        // Fermer la modale
        closeModal() {
            this.setData({
                showModal: false
            });
        },
        
        // Déclencher l'événement de changement vers le parent
        triggerChange() {
            this.triggerEvent('change', {
                field: 'jr_categorysell',
                value: this.data.selectedValue,
                category: this.data.selectedCategory,
                displayValue: this.data.displayValue
            });
        }
    },
    
    ready() {
        // Charger les catégories au démarrage
        this.loadCategories();
    }
});
