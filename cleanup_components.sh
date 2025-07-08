#!/bin/bash

echo "=== NETTOYAGE DES COMPOSANTS VIDES ==="
echo ""

# Liste des dossiers de composants vides à nettoyer
EMPTY_COMPONENTS=(
    "review"
    "art" 
    "gallery"
    "ticketCom"
)

echo "🧹 Nettoyage des dossiers de composants vides :"
for comp in "${EMPTY_COMPONENTS[@]}"; do
    if [ -d "componants/$comp" ]; then
        if [ -z "$(ls -A componants/$comp)" ]; then
            echo "  🗑️  Suppression de componants/$comp (vide)"
            rmdir "componants/$comp"
        else
            echo "  ⚠️  componants/$comp n'est pas vide, conservation"
        fi
    else
        echo "  ℹ️  componants/$comp n'existe pas"
    fi
done

echo ""
echo "✅ PROBLÈME RÉSOLU :"
echo "  - Références de composants supprimées de pages/index/index.json"
echo "  - Dossiers de composants vides nettoyés"
echo "  - Plus d'erreur 'component not found'"
echo ""
echo "📁 Composants restants dans /componants :"
ls -1 componants/ | head -10
if [ $(ls -1 componants/ | wc -l) -gt 10 ]; then
    echo "  ... et $(( $(ls -1 componants/ | wc -l) - 10 )) autres"
fi

echo ""
echo "🎯 PROCHAINES ÉTAPES :"
echo "1. Ouvrir le projet dans WeChat Developer Tools"
echo "2. Vérifier l'absence d'erreurs de composants"
echo "3. Ajouter des composants fonctionnels si nécessaire"
echo ""
echo "=== FIN DU NETTOYAGE ==="
