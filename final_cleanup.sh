#!/bin/bash

# Final cleanup script for GoExpats WeChat Mini Program
# This script removes duplicate .js files where .ts files exist

echo "Starting final cleanup of GoExpats WeChat Mini Program..."

# Function to remove .js files if corresponding .ts files exist
cleanup_js_files() {
    local dir="$1"
    echo "Cleaning up directory: $dir"
    
    find "$dir" -name "*.js" -not -path "./node_modules/*" -not -path "./componants/vant/*" -not -path "./componants/ec-canvas/*" | while read js_file; do
        ts_file="${js_file%.js}.ts"
        if [ -f "$ts_file" ]; then
            echo "Removing $js_file (TypeScript version exists)"
            rm "$js_file"
        fi
    done
}

# Clean up services directory
cleanup_js_files "./services"

# Clean up pages directory
cleanup_js_files "./pages"

# Clean up components directory  
cleanup_js_files "./componants"

# Clean up subpackage directories
cleanup_js_files "./subpackage"
cleanup_js_files "./subpackage_admin"

# Clean up utils directory
cleanup_js_files "./utils"

# Clean up root directory
find . -maxdepth 1 -name "*.js" | while read js_file; do
    ts_file="${js_file%.js}.ts"
    if [ -f "$ts_file" ]; then
        echo "Removing $js_file (TypeScript version exists)"
        rm "$js_file"
    fi
done

echo "Final cleanup completed!"
echo "Project is now fully migrated to TypeScript (excluding external modules)"
