# Fix for AddListing Category Selection Modal

## Issue
The category selection modal was not showing when accessing the addListing page without a type parameter.

## Root Cause
The `onLoad` function in `addListing.ts` was not checking if the `options.type` parameter was missing and therefore not showing the category selection modal.

## Solution

### 1. Fixed WXML Runtime Warning
Fixed the `wx:key` syntax in `addListing.wxml` line 210:
- **Before**: `wx:key="{{index}}"`
- **After**: `wx:key="index"`

### 2. Added Category Selection Modal Logic
Modified the `onLoad` function in `addListing.ts` to show the category selection modal when no type is provided:

```typescript
// Show category selection modal if no type is provided
if (!options.type || options.type === '') {
    that.setData({
        showCategoryModal: true,
        loading: false
    });
    return;
}
```

### 3. Existing Modal System
The modal system already existed with:
- `showCategoryModal` data property
- `showCategorySelection()` and `hideCategoryModal()` methods  
- `selectListingType()` method to handle category selection
- Complete WXML modal structure at line 624

## Testing
To test the fix:
1. Navigate to the addListing page without any type parameter
2. The category selection modal should now appear
3. Selecting a category should hide the modal and set the appropriate type

## Files Modified
- `/mnt/d/work/goexpatsapp/subpackage_admin/addListing/addListing.wxml` - Fixed wx:key syntax
- `/mnt/d/work/goexpatsapp/subpackage_admin/addListing/addListing.ts` - Added modal display logic in onLoad

The category selection modal should now properly display when navigating to addListing without specifying a type parameter.
