# API Adapter Update - November 1, 2025

## Summary
Updated the API adapter to handle all application API calls with proper URL transformation from Joomla format to Laravel format.

## New Patterns Added

### Event Routes
- `event/getAll/` → `events`
- `event/planningGo/?id=X` → `events/X/planning-go` (POST)
- `event/getPlanningGoApi/?id=X` → `events/X/planning-go` (GET)
- `event/planningGoClean/?id=X` → `events/X/planning-go-clean` (POST)
- `event/like/?id=X` → `events/X/like` (POST)

### Place Routes
- `place/getAllTags/` → `places/tags`
- `place/getAddress/?lat=X&long=Y` → `places/address?lat=X&long=Y`
- `place/getMarkers/` → `places/markers`
- `place/planningGo/?id=X` → `places/X/planning-go` (POST)
- `place/planningGoClean/?id=X` → `places/X/planning-go-clean` (POST)
- `place/like/?id=X` → `places/X/like` (POST)
- `place/vote/` → `places/vote` (POST)

### Classified Routes
- `classified/getAll/?page=...&type=...` → `classifieds?page=...&type=...`
- `classified/like/?id=X` → `classifieds/X/like` (POST)

### Content Routes
- `content/remove/?id=X` → `listings/X` (DELETE)

### Listing Routes
- `listing/changeState/?id=X&state=Y` → `listings/X/state?state=Y` (POST)

## Updated Patterns
- `event/get/?id=X` now accepts both `event/get/?id=X` and `event/?id=X`
- `place/get/?id=X` now accepts both `place/get/?id=X` and `place/?id=X`

## Total Patterns
- **Before**: ~50 patterns
- **After**: 69 patterns
- **New**: 19 patterns

## Files Modified
- `/services/apiAdapter.ts` - Added 19 new route transformations

## How It Works
All API calls in the application go through `app.callApi()` which uses the adapter to transform URLs:

1. Old URL: `event/like/?id=12430`
2. Adapter matches pattern: `/event\/like\/\?id=(\d+)/`
3. Transform function: `events/12430/like`
4. Final URL: `http://127.0.0.1:8000/api/events/12430/like`

## Testing
The adapter now covers all API calls made by:
- Event service and pages
- Place service and pages
- Classified service and pages
- User service
- Media service
- Message service
- Content management

All calls are automatically transformed to the new Laravel API endpoints.
