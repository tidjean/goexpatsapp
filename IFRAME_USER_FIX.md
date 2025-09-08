# Iframe User Authentication Fix

## Issues Fixed

### 1. **Iframe Page User Loss**
**Problem**: When navigating to iframe pages, the app was losing the authenticated user and creating anonymous users.

**Root Cause**: 
- `iframe.ts` was calling `userService.getUser()` immediately without waiting for user service initialization
- This caused premature user creation before authentication was complete

**Fix**:
- Added `checkUserReady()` function that waits for `app.globalData.userReady` 
- Only calls user service methods after initialization is complete
- Added `onShow()` lifecycle method to refresh user data when page becomes visible

### 2. **Menu Component User Sync Issues**
**Problem**: Menu component was loading user data without waiting for authentication and wasn't updating when user changed.

**Root Cause**:
- `getUserAsync()` was called synchronously during component initialization
- No mechanism to detect user changes and update UI

**Fix**:
- Added user service ready check before getting user data
- Implemented user change event listener system
- Menu now subscribes to user changes and updates automatically
- Removed inefficient polling, replaced with event-driven updates

### 3. **App.ts onLoad User Issues**
**Problem**: `app.onLoad()` was calling `userService.getUser()` synchronously without waiting for initialization.

**Fix**:
- Added `waitForUserService()` function that waits for user service readiness
- Ensures page data is only set after user is properly loaded

### 4. **User Service Improvements**

#### Enhanced Initialization
- Added initialization state tracking to prevent multiple concurrent initializations
- Immediate use of valid cached users to reduce authentication delays
- Better error handling for API failures

#### Conservative User Updates
- Prevents downgrading from registered to anonymous users
- Better handling of API failures by preserving valid cached users
- Added user change notification system

#### New Methods Added
- `refreshUser()`: Force refresh user data from server
- `onUserChange()`: Subscribe to user state changes  
- `forceUserRefresh()`: Complete user re-initialization
- `createAccount()`: Account creation functionality
- `isMikeFriend()`: Mike friend status check
- `showMikeModal()`: Modal for blacklisted users

## Key Improvements

### 1. **Robust Authentication Flow**
```typescript
// Before: Immediate user access (risky)
userService.getUser(callback)

// After: Wait for readiness
const checkUserReady = () => {
    if (app.globalData.userReady) {
        userService.getUser(callback)
    } else {
        setTimeout(checkUserReady, 100);
    }
};
```

### 2. **Event-Driven User Updates**
```typescript
// Menu component now subscribes to user changes
userService.userService.onUserChange((user) => {
    console.log('User data changed, updating UI...');
    that.setData({ user: user });
});
```

### 3. **Cache Preservation**
```typescript
// Prevents user downgrades
if (serverUser.nickname === 'anonymous' && cachedUser.account === 'registered') {
    console.log('Preventing user downgrade from registered to anonymous');
    return false;
}
```

### 4. **Better Error Recovery**
```typescript
// If API fails, preserve valid cached user
if (cachedUser && cachedUser.account === 'registered') {
    console.log('API failed but keeping valid cached user');
    this.currentUser = cachedUser;
} else {
    this.createAnonymousUser();
}
```

## Usage Instructions

### For Developers

1. **Testing User Persistence**: Navigate between pages and iframe pages to verify user state is maintained
2. **Testing User Updates**: Use `userService.refreshUser()` to force user data refresh
3. **Monitoring User Changes**: Subscribe to user changes in components that need real-time updates

### For Users

1. **Improved Experience**: No more unexpected logouts when navigating to iframe pages
2. **Faster Loading**: Valid cached users are used immediately
3. **Auto-Updates**: Menu and other components automatically reflect user changes

## Files Modified

1. `/pages/page/iframe.ts` - Added user service ready checks and onShow refresh
2. `/componants/menu.ts` - Added event-driven user updates and refresh improvements  
3. `/services/userService.ts` - Enhanced initialization, caching, and event system
4. `/app.ts` - Added user service ready checks in onLoad

## Testing Checklist

- [ ] Navigate to iframe page with authenticated user
- [ ] Verify user persists after iframe navigation
- [ ] Test menu component updates when user changes
- [ ] Test app recovery from network failures
- [ ] Verify no anonymous user creation for valid users
- [ ] Test user refresh functionality

## Notes

- Changes are backward compatible with existing code
- No breaking changes to public API
- Improved error handling and logging for debugging
- Event system prevents memory leaks with proper unsubscribe pattern
