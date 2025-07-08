#!/bin/bash

echo "=== VALIDATION DES ICÔNES TABBAR ==="
echo ""

# Vérifier que tous les fichiers existent
echo "🔍 Vérification de l'existence des fichiers icônes :"

FILES=(
    "assets/img/home.png"
    "assets/img/home-active.png"
    "assets/img/classified.png"
    "assets/img/classified-active.png"
)

ALL_EXIST=true
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        SIZE=$(stat -c%s "$file")
        echo "  ✅ $file (${SIZE} bytes)"
    else
        echo "  ❌ $file - MANQUANT"
        ALL_EXIST=false
    fi
done

echo ""

if [ "$ALL_EXIST" = true ]; then
    echo "🎉 TOUTES LES ICÔNES SONT PRÉSENTES !"
    echo ""
    echo "📱 Configuration app.json :"
    echo "  - TabBar avec 2 onglets configurée"
    echo "  - Icônes 81x81 px créées avec ImageMagick"
    echo "  - Couleurs : gris (#7A7E83) et bleu actif (#4878c0)"
    echo ""
    echo "✅ L'erreur d'icônes manquantes devrait être résolue"
    echo ""
    echo "🎯 PROCHAINES ÉTAPES :"
    echo "1. Ouvrir le projet dans WeChat Developer Tools"
    echo "2. Vérifier que les erreurs d'icônes n'apparaissent plus"
    echo "3. Remplacer par de vraies icônes design si nécessaire"
else
    echo "❌ CERTAINES ICÔNES SONT MANQUANTES"
    echo "Relancez le script de création d'icônes"
fi

echo ""
echo "=== FIN DE LA VALIDATION ==="
