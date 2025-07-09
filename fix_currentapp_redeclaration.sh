#!/bin/bash

# Script to fix currentApp variable redeclaration issues
# Changes global currentApp declarations to local function-scoped getApp() calls

echo "Fixing currentApp variable redeclaration issues..."

# List of files that have the issue
files=(
    "componants/OAfellow/OAfellow.ts"
    "componants/art.ts"
    "componants/classified.ts"
    "componants/classifieds/ebayComponant.ts"
    "componants/cu-custom/cu-custom.ts"
    "componants/event.ts"
    "componants/gallery.ts"
    "componants/getNotification.ts"
    "componants/listing.ts"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "Fixing $file..."
        
        # Remove the global currentApp declaration
        sed -i '/^const currentApp = getApp<IAppOption>()/d' "$file"
        sed -i '/^var currentApp = getApp<IAppOption>()/d' "$file"
        sed -i '/^const currentApp = getApp()/d' "$file"
        sed -i '/^var currentApp = getApp()/d' "$file"
        
        # Replace currentApp. with getApp<IAppOption>().
        sed -i 's/currentApp\./getApp<IAppOption>()./g' "$file"
        
        echo "Fixed $file"
    else
        echo "File not found: $file"
    fi
done

echo "currentApp variable redeclaration fixes completed!"
