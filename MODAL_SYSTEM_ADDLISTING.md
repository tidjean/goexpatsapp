# Système de Modal pour AddListing

## Vue d'ensemble

Le système de modal pour `addListing.ts` permet aux utilisateurs de sélectionner facilement le type de listing qu'ils souhaitent créer (place, event, classified, sell) et ensuite de choisir une sous-catégorie appropriée.

## Composants

### 1. Modal Principal de Sélection de Catégorie
- **Trigger**: Bouton "Sélectionner une catégorie" affiché quand `type` est vide
- **Fonction**: `showCategorySelection()` et `hideCategoryModal()`
- **Options**: Place, Event, Classified, Sell

### 2. Modals de Sous-catégories

#### Modal Place (`showPlaceModal`)
Catégories disponibles :
- Restaurant
- Bar
- Hôtel
- Magasin
- Service
- Santé
- Éducation
- Divertissement

#### Modal Event (`showEventModal`)
Catégories disponibles :
- Culturel
- Sport
- Business
- Social
- Éducatif
- Charité
- Festival
- Atelier

#### Modal Classified (`showClassifiedModal`)
Catégories disponibles :
- Logement
- Emplois
- Services
- Communauté
- Personnel
- Discussion

#### Modal Sell (`showSellModal`)
Catégories disponibles :
- Électronique
- Mobilier
- Vêtements
- Livres
- Sport
- Véhicules
- Maison
- Autre

## Flux de Fonctionnement

1. **Initialisation**: Si aucun `type` n'est fourni dans les options, l'utilisateur voit le bouton de sélection de catégorie
2. **Sélection Principale**: L'utilisateur clique sur "Sélectionner une catégorie" → Modal principal s'ouvre
3. **Choix de Type**: L'utilisateur sélectionne un type (place/event/classified/sell)
4. **Sélection Sous-catégorie**: Le modal spécifique au type s'ouvre automatiquement
5. **Finalisation**: La sous-catégorie est sauvegardée dans `dataPost` et le modal se ferme

## Méthodes Clés

### Méthodes de Contrôle des Modals
- `showCategorySelection()` - Affiche le modal principal
- `hideCategoryModal()` - Cache le modal principal
- `selectListingType(e)` - Gère la sélection du type principal
- `closeAllModals()` - Ferme tous les modals

### Méthodes Spécifiques par Type
- `showPlaceModal()` / `hidePlaceModal()` / `selectPlaceCategory(e)`
- `showEventModal()` / `hideEventModal()` / `selectEventCategory(e)`
- `showClassifiedModal()` / `hideClassifiedModal()` / `selectClassifiedCategory(e)`
- `showSellModal()` / `hideSellModal()` / `selectSellCategory(e)`

## Données Stockées

Les sélections sont stockées dans `wx.getStorageSync('dataPost')` avec les clés :
- **Place**: `jr_businesstype`
- **Event**: `jr_eventtype`
- **Classified**: `jr_typeclas`
- **Sell**: `jr_categorysell`

## Interface Utilisateur

### Boutons de Déclenchement
- Bouton principal quand `type == ''`
- Bouton "Changer" quand une catégorie est déjà sélectionnée

### Structure des Modals
Tous les modals suivent la même structure :
- Header avec titre et bouton de fermeture
- Liste d'options avec icônes
- Gestion des événements de tap/catchtap

## Intégration avec le Formulaire

Le système s'intègre parfaitement avec le formulaire existant :
- Validation basée sur le type sélectionné
- Affichage conditionnel des champs selon le type
- Sauvegarde des données dans le bon format pour l'API

## Avantages

1. **UX Améliorée**: Interface claire et intuitive
2. **Modularité**: Chaque type a son propre modal
3. **Flexibilité**: Facile d'ajouter de nouvelles catégories
4. **Consistance**: Structure uniforme pour tous les modals
5. **Performance**: Chargement à la demande des options
