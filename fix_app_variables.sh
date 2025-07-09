#!/bin/bash

# Script to fix 'app' variable redeclaration issues
# Changes global 'var app = getApp()' to local scoped variables

echo "Fixing app variable redeclaration issues..."

# Find all .ts files (excluding node_modules, vant, ec-canvas)
find . -name "*.ts" -not -path "./node_modules/*" -not -path "./componants/vant/*" -not -path "./componants/ec-canvas/*" | while read file; do
    # Check if file contains 'var app = getApp' or 'const app = getApp' at the beginning of the file
    if grep -q "^var app = getApp\|^const app = getApp" "$file"; then
        echo "Fixing $file..."
        
        # Change 'var app = getApp()' to 'const currentApp = getApp()'
        sed -i 's/^var app = getApp()/const currentApp = getApp<IAppOption>()/g' "$file"
        sed -i 's/^const app = getApp()/const currentApp = getApp<IAppOption>()/g' "$file"
        
        # Replace all references to 'app.' with 'currentApp.'
        sed -i 's/\bapp\./currentApp./g' "$file"
        
        # But keep 'getApp' calls as they are
        sed -i 's/getcurrentAppApp/getApp/g' "$file"
        
        echo "Fixed $file"
    fi
done

echo "App variable redeclaration fixes completed!"
