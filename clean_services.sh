#!/bin/bash

echo "=== ANALYSE DES SERVICES .TS vs .JS ==="
echo ""

cd services

# Fonction pour vérifier si un fichier TS a du contenu significatif
check_ts_content() {
    local ts_file="$1"
    local lines=$(wc -l < "$ts_file")
    local content_lines=$(grep -v "^//" "$ts_file" | grep -v "^$" | wc -l)
    
    if [ $content_lines -gt 5 ]; then
        return 0  # A du contenu significatif
    else
        return 1  # Contenu minimal
    fi
}

# Analyser chaque paire .ts/.js
for ts_file in *.ts; do
    js_file="${ts_file%.ts}.js"
    
    if [ -f "$js_file" ]; then
        echo "📁 $ts_file vs $js_file"
        
        ts_size=$(stat -c%s "$ts_file")
        js_size=$(stat -c%s "$js_file")
        
        echo "   TS: $ts_size bytes"
        echo "   JS: $js_size bytes"
        
        if check_ts_content "$ts_file"; then
            echo "   ✅ TS a du contenu significatif - Supprimer JS"
            rm "$js_file"
            echo "   🗑️  $js_file supprimé"
        else
            echo "   ⚠️  TS a peu de contenu - Garder JS pour l'instant"
        fi
        echo ""
    else
        echo "📁 $ts_file (pas de JS correspondant)"
        echo ""
    fi
done

echo "=== NETTOYAGE TERMINÉ ==="
ls -la *.ts *.js 2>/dev/null | head -20
