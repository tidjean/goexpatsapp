# API URL Transformation - Direct in callApi()

## Implementation
- **File**: `app.ts` (callApi method, lines 197-290)
- **Strategy**: Integrated URL transformation directly in `callApi()` instead of using external adapter
- **Benefit**: Simpler, faster, no external dependencies

## URL Transformations Supported

### Events
- `event/?id=X` → `events/X`
- `event/get/?id=X` → `events/X`
- `event/getAll/` → `events`
- `event/search/` → `events`
- `event/like/?id=X` → `events/X/like` (POST)
- `event/planningGo/?id=X` → `events/X/planning-go` (POST)
- `event/getPlanningGoApi/?id=X` → `events/X/planning-go`
- `event/planningGoClean/?id=X` → `events/X/planning-go-clean` (POST)
- `event/add/` → `events` (POST)
- `event/edit/` → `events` (PUT)

### Places
- `place/?id=X` → `places/X`
- `place/get/?id=X` → `places/X`
- `place/getAllTags/` → `places/tags`
- `place/getAddress/?lat=X&long=Y` → `places/address?lat=X&long=Y`
- `place/getMarkers/` → `places/markers`
- `place/planningGo/?id=X` → `places/X/planning-go` (POST)
- `place/planningGoClean/?id=X` → `places/X/planning-go-clean` (POST)
- `place/like/?id=X` → `places/X/like` (POST)
- `place/vote/` → `places/vote` (POST)
- `place/search/` → `places`
- `place/add/` → `places` (POST)
- `place/edit/` → `places` (PUT)

### Classifieds
- `classified/?id=X` → `classifieds/X`
- `classified/get/?id=X` → `classifieds/X`
- `classified/getAll/?page=...` → `classifieds?page=...`
- `classified/like/?id=X` → `classifieds/X/like` (POST)
- `classified/getCategories/` → `classifieds/categories`
- `classified/getCharities/` → `classifieds/charities`
- `classified/getMainTagsAPI/` → `classifieds/types`
- `classified/prepaid/?id=X` → `classifieds/X/payment` (POST)
- `classified/sold/?id=X` → `classifieds/X/mark-sold` (POST)
- `classified/add/` → `classifieds` (POST)
- `classified/edit/` → `classifieds` (PUT)
- `classified/search/` → `classifieds`
- `classified/validateCharitySell/?id=X` → `classifieds/X/validate-charity` (POST)
- `classified/cancelCharitySell/?id=X` → `classifieds/X/cancel-charity` (POST)

### Listings
- `listing/changeState/?id=X&state=Y` → `listings/X/state?state=Y` (POST)
- `listing/get/?id=X` → `listings/X`
- `listing/publish/` → `listings/publish` (POST)

### Content
- `content/remove/?id=X` → `listings/X` (DELETE)

### User
- Minimal transformations (mostly kept as-is for compatibility)
- `user/get/` → `user`
- `user/login/` → `user/login` (POST)
- `user/register/` → `user/register` (POST)

### Feed
- Query parameters preserved: `feed/get?page=0&limit=20` → `feed/get?page=0&limit=20`

## How It Works

1. **URL arrives in callApi()**: 
   ```javascript
   app.callApi({ url: 'event/like/?id=12430' })
   ```

2. **Transform function matches pattern**:
   ```regex
   /^event\/like\/\?id=(\d+)/
   ```

3. **Execute transform function**:
   ```javascript
   transform: (m) => `events/${m[1]}/like`  // → events/12430/like
   ```

4. **Set method** if specified:
   ```javascript
   method: 'POST'
   ```

5. **Final request**:
   ```
   POST http://127.0.0.1:8000/api/events/12430/like
   ```

## Backward Compatibility
- URLs that don't match any pattern are passed through unchanged
- This allows gradual migration if needed
- Old API calls can coexist temporarily

## Performance
- No external file to load
- Pattern matching done inline
- Direct transformation before request

## Files Modified
- `app.ts` - Added URL transformation in callApi() method

## Files No Longer Needed (optional cleanup)
- `services/apiAdapter.ts` - Can be deleted if no longer used elsewhere
- Any adapter imports in other files can be removed

## Testing
All service files continue to use original URLs:
- `eventService.ts`: `event/like/?id=X` (not changed)
- `placeService.ts`: `place/like/?id=X` (not changed)
- `classifiedService.ts`: `classified/like/?id=X` (not changed)
- etc.

The transformation happens transparently in `callApi()`.

## Next Steps (Optional)
1. Remove apiAdapter.ts if confirmed not used elsewhere
2. Update remaining services if needed
3. Test all API calls end-to-end
4. Monitor console logs for any unmapped URLs
