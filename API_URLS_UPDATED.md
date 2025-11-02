# API URLs Updated - November 1, 2025

## Summary
Updated application API URLs from old Joomla format to new Laravel format. URLs are now called directly without transformation in `callApi()`.

## Files Updated

### Critical Pages ✅
- `pages/events/event.ts` - Event detail page
  - ✅ `event/get/?id=X` → `events/X`
  - ✅ `content/remove/?id=X` → `listings/X` (DELETE)
  - ✅ `event/planningGo/?id=X` → `events/X/planning-go` (POST)
  - ✅ `event/getPlanningGoApi/?id=X` → `events/X/planning-go`
  - ✅ `event/planningGoClean/?id=X` → `events/X/planning-go-clean` (POST)
  - ✅ `event/like/?id=X` → `events/X/like` (POST)
  - ✅ `listing/changeState/?id=X&state=Y` → `listings/X/state?state=Y` (POST)

- `pages/places/place.ts` - Place detail page
  - ✅ `content/remove/?id=X` → `listings/X` (DELETE)
  - ✅ `place/planningGo/?id=X` → `places/X/planning-go` (POST)
  - ✅ `place/planningGoClean/?id=X` → `places/X/planning-go-clean` (POST)
  - ✅ `place/like/?id=X` → `places/X/like` (POST)

- `pages/classifieds/classified.ts` - Classified detail page
  - ✅ `classified/like/?id=X` → `classifieds/X/like` (POST)

- `pages/classifieds/classifieds.ts` - Classifieds list
  - ✅ `classified/getAll/?page=0&type=...` → `classifieds?page=0&type=...`
  - ✅ `classified/getAll/?page=N&type=...` → `classifieds?page=N&type=...`

- `pages/classifieds/sells.ts` - Classifieds sales list
  - ✅ `classified/getAll/?page=...` → `classifieds?page=...`

- `pages/arts/art.ts` - Article detail
  - ✅ `article/get/?id=X` → `articles/X`
  - ✅ `article/like/?id=X` → `articles/X/like` (POST)

- `pages/arts/arts.ts` - Articles list
  - ✅ `article/getAll/?type=...&page=...` → `articles?type=...&page=...`

- `pages/events/events.ts` - Events list
  - ✅ `event/getAll/` → `events`

### Services ✅
- `services/placeService.ts`
  - ✅ `place/get/?id=X` → `places/X`
  - ✅ `place/getAllTags/` → `places/tags`
  - ✅ `place/getAddress/?lat=X&long=Y` → `places/address?lat=X&long=Y`
  - ✅ `place/getMarkers/` → `places/markers` (POST)
  - ✅ `place/vote/` → `places/vote` (POST)

- `services/classifiedService.ts`
  - ✅ `classified/get/?id=X` → `classifieds/X`
  - ✅ `classified/getCategories/` → `classifieds/categories`
  - ✅ `classified/getCharities/` → `classifieds/charities`
  - ✅ `classified/prepaid/?id=X` → `classifieds/X/payment` (POST)
  - ✅ `classified/sold/?id=X` → `classifieds/X/mark-sold` (POST)
  - ✅ `classified/getObjectSwap/` → `classifieds/swap-items`
  - ✅ `classified/getSwap/?id=X` → `classifieds/X/swap-items`
  - ✅ `classified/swapAction/?from_id=X&to_id=Y&status=Z` → `classifieds/X/swap/Y?status=Z` (POST)
  - ✅ `classified/changeSwapActionStatus/?id=X&status=Y` → `classifieds/X/swap-status?status=Y` (POST)
  - ✅ `classified/getMainTagsAPI/` → `classifieds/types`
  - ✅ `classified/validateCharitySell/?id=X` → `classifieds/X/validate-charity` (POST)
  - ✅ `classified/cancelCharitySell/?id=X` → `classifieds/X/cancel-charity` (POST)

- `services/listingService.ts`
  - ✅ `listing/get/?id=X` → `listings/X`
  - ✅ `listing/getModeration/` → `listings/moderation`
  - ✅ `content/claim/?id=X` → `listings/X/claim` (POST)
  - ✅ `content/moderateClaim/?id=X&status=Y` → `listings/X/moderate-claim?status=Y`
  - ✅ `listing/changeState/?id=X&state=Y` → `listings/X/state?state=Y` (POST)
  - ✅ `content/search/?q=X` → `listings/search?q=X`
  - ✅ `listing/getStats/?id=X` → `listings/X/stats`
  - ✅ `listing/publish/?id=X` → `listings/publish` (POST, with id in body)
  - ✅ `listing/getReviews/?id=X` → `reviews?listing_id=X`
  - ✅ `listing/getReference/` → `listings/reference` (POST)

- `services/eventService.ts`
  - ✅ `event/add/` → `events` (POST)
  - ✅ `event/edit/` → `events` (PUT)

- `services/languageService.ts`
  - ✅ `content/getLanguage/?ln=X` → `content/getLanguage?ln=X`

- `services/reviewService.ts`
  - ✅ `review/get/?id=X` → `reviews/X`

## Still TODO

### Medium Priority
- `services/articleService.ts` - article/getAll, etc
- `services/mediaService.ts` - media upload/delete
- `services/messageService.ts` - message operations
- `services/userService.ts` - user operations
- `services/promoService.ts` - promo operations
- `subpackage_admin/galleryService.ts` - gallery operations
- `subpackage/reviews/reviews.ts` - review listing
- `subpackage/ticketService.ts` - ticket operations
- Additional review operations in reviewService.ts

### Low Priority
- Gallery operations
- Ticket operations
- Comments and other minor operations
- Subpackage operations

## Transformation Logic Status

- ✅ Direct URLs now used (no transformation needed for updated files)
- ⏳ Transformation logic still in app.ts as fallback for unmapped URLs
- 📋 Can be removed once all services are updated

## Next Steps

1. Continue updating remaining services
2. Update subpackage services
3. Test all API endpoints
4. Remove transformation fallback from app.ts
5. Final integration test
