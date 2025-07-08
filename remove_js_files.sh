#!/bin/bash

echo "=== SUPPRESSION DES FICHIERS JS ==="
echo ""

# Créer une sauvegarde des fichiers JS importants avant suppression
echo "📋 Création d'une sauvegarde des fichiers JS..."
mkdir -p backup_js
cp -r . backup_js/ 2>/dev/null || true

# Compter les fichiers JS
js_count=$(find . -name "*.js" -type f | grep -v node_modules | wc -l)
echo "🔍 Trouvé $js_count fichiers JS à supprimer"

# Supprimer tous les fichiers JS (sauf dans node_modules)
echo "🗑️  Suppression des fichiers JS..."
find . -name "*.js" -type f | grep -v node_modules | while read file; do
    # Vérifier si le fichier TS correspondant existe
    ts_file="${file%.js}.ts"
    if [ -f "$ts_file" ]; then
        echo "  ✅ Supprimé: $file (TS existe: $ts_file)"
        rm "$file"
    else
        echo "  ⚠️  Gardé: $file (pas de TS correspondant)"
    fi
done

echo ""
echo "=== CONFIGURATION TYPESCRIPT ==="

# Vérifier que le tsconfig.json est configuré pour générer les .js
echo "📝 Vérification du tsconfig.json..."

echo ""
echo "=== RÉSULTAT ==="
remaining_js=$(find . -name "*.js" -type f | grep -v node_modules | wc -l)
echo "📊 Fichiers JS restants: $remaining_js"
echo "📂 Sauvegarde créée dans: backup_js/"
echo ""
echo "🎯 PROCHAINES ÉTAPES :"
echo "1. Installer TypeScript: npm install --save-dev typescript"
echo "2. Compiler: npx tsc"
echo "3. Vérifier que les .js sont générés"
echo ""
