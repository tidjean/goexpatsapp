#!/bin/bash

echo "Fixing all remaining currentApp references..."

# Find all TypeScript files that contain currentApp references
files_with_currentapp=$(grep -l "currentApp" /mnt/d/work/goexpatsapp/**/*.ts 2>/dev/null | head -20)

for file in $files_with_currentapp; do
    if [[ -f "$file" ]]; then
        echo "Processing $file..."
        
        # Check if the file already has an app variable
        if grep -q "const app = getApp<IAppOption>()" "$file"; then
            echo "  Found existing app variable, replacing currentApp with app"
            sed -i 's/currentApp\./app\./g' "$file"
        else
            echo "  No app variable found, replacing currentApp with getApp<IAppOption>()"
            sed -i 's/currentApp\./getApp<IAppOption>()./g' "$file"
        fi
    fi
done

echo "Done fixing currentApp references!"
