#!/bin/bash

echo "=== CONVERSION JS VERS TS ==="
echo ""

# Créer un dossier temporaire pour les logs
mkdir -p conversion_logs

# Fonction pour convertir un fichier JS en TS
convert_js_to_ts() {
    local js_file="$1"
    local ts_file="${js_file%.js}.ts"
    
    echo "Converting: $js_file -> $ts_file"
    
    # Créer une sauvegarde
    cp "$js_file" "${js_file}.backup"
    
    # Copier le contenu JS vers TS avec quelques modifications de base
    cp "$js_file" "$ts_file"
    
    # Ajouter des améliorations TypeScript de base au début du fichier
    {
        echo "// Converted from JS to TS"
        echo "// TODO: Add proper TypeScript types"
        echo ""
        cat "$ts_file"
    } > "${ts_file}.tmp"
    
    mv "${ts_file}.tmp" "$ts_file"
    
    echo "  ✅ Created: $ts_file"
}

# Lister tous les fichiers JS (hors node_modules)
echo "🔍 Recherche des fichiers JS à convertir..."
js_files=$(find . -name "*.js" -type f | grep -v node_modules | grep -v ".backup")

converted_count=0
skipped_count=0

for js_file in $js_files; do
    # Calculer le nom du fichier TS correspondant
    ts_file="${js_file%.js}.ts"
    
    # Vérifier si le fichier TS existe déjà
    if [ -f "$ts_file" ]; then
        echo "⏭️  Skipping $js_file (TS already exists: $ts_file)"
        ((skipped_count++))
    else
        convert_js_to_ts "$js_file"
        echo "$js_file -> $ts_file" >> conversion_logs/converted_files.log
        ((converted_count++))
    fi
done

echo ""
echo "=== RÉSULTATS ==="
echo "📊 Fichiers convertis: $converted_count"
echo "⏭️  Fichiers ignorés (TS existe): $skipped_count"
echo ""
echo "📝 Log des conversions: conversion_logs/converted_files.log"
echo ""
echo "⚠️  PROCHAINES ÉTAPES MANUELLES :"
echo "1. Vérifier chaque fichier TS généré"
echo "2. Ajouter les types TypeScript appropriés"
echo "3. Corriger les erreurs de compilation"
echo "4. Supprimer les fichiers .js.backup si tout fonctionne"
echo ""
