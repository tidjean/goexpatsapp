#!/bin/bash

# Fix remaining currentApp redeclarations
echo "Fixing remaining currentApp redeclarations..."

# Array of files with currentApp redeclarations
files=(
    "/mnt/d/work/goexpatsapp/subpackage/messages/messages.ts"
    "/mnt/d/work/goexpatsapp/subpackage/messages/message.ts"
    "/mnt/d/work/goexpatsapp/subpackage/reviews/reviews.ts"
    "/mnt/d/work/goexpatsapp/subpackage/moment/moment.ts"
    "/mnt/d/work/goexpatsapp/subpackage/tickets/addUser.ts"
    "/mnt/d/work/goexpatsapp/subpackage/search/search.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/moderation/moderation.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/addListing/place3.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/account/shop.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/account/notifications.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/account/editProfile.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/account/account.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/addListing/marketing.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/addListing/event1.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/addListing/classified2.ts"
    "/mnt/d/work/goexpatsapp/subpackage_admin/banners/banner.ts"
    "/mnt/d/work/goexpatsapp/componants/ticketCom.ts"
    "/mnt/d/work/goexpatsapp/componants/user/userComponant.ts"
    "/mnt/d/work/goexpatsapp/componants/review.ts"
    "/mnt/d/work/goexpatsapp/componants/place.ts"
    "/mnt/d/work/goexpatsapp/componants/ownerReviewNotification.ts"
    "/mnt/d/work/goexpatsapp/componants/modals/modal.ts"
    "/mnt/d/work/goexpatsapp/pages/arts/art.ts"
    "/mnt/d/work/goexpatsapp/pages/page/go.ts"
    "/mnt/d/work/goexpatsapp/pages/arts/arts.ts"
    "/mnt/d/work/goexpatsapp/pages/classifieds/swap.ts"
    "/mnt/d/work/goexpatsapp/pages/classifieds/sells.ts"
    "/mnt/d/work/goexpatsapp/pages/places/places.ts"
    "/mnt/d/work/goexpatsapp/pages/classifieds/classifieds.ts"
    "/mnt/d/work/goexpatsapp/pages/classifieds/classified.ts"
)

# Process each file
for file in "${files[@]}"; do
    if [[ -f "$file" ]]; then
        echo "Processing $file..."
        
        # First, read the file to see if it has currentApp declaration
        if grep -q "const currentApp = getApp<IAppOption>()" "$file"; then
            echo "  Found currentApp declaration in $file"
            
            # Create a temporary file
            temp_file=$(mktemp)
            
            # Remove the const currentApp line and replace all currentApp references
            sed '/const currentApp = getApp<IAppOption>()/d' "$file" | \
            sed 's/currentApp\./getApp<IAppOption>()./g' > "$temp_file"
            
            # Replace the original file
            mv "$temp_file" "$file"
            echo "  Fixed $file"
        else
            echo "  No currentApp declaration found in $file"
        fi
    else
        echo "  File not found: $file"
    fi
done

echo "All currentApp redeclarations have been fixed!"
