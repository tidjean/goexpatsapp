# Fix: Empty Code Parameter in API Calls

## Problem Identified

The `api/user/get` call was receiving an empty `code` parameter instead of the WeChat temporary code.

**URL observed:**
```
api/user/get?code=&session=&api=tianjin
```

**Expected:**
```
api/user/get?code=WECHAT_TEMP_CODE&session=&api=tianjin
```

## Root Cause: Race Condition

### The Issue
1. `login()` method stores temporary user: `{ wechatId: res.code, code: res.code }`
2. `initialize()` method (running concurrently) clears user storage: `wx.setStorageSync('user', null)`
3. `callApi()` calls `getUser()` but finds empty/anonymous user
4. Result: `userData.wechatId` is empty → `code=` parameter is empty

### The Race Condition Flow
```
Time 1: login() → Store temporary user with WeChat code
Time 2: initialize() → Clear user storage (session invalid)
Time 3: callApi() → getUser() → Returns anonymous user
Time 4: API call → code= (empty)
```

## Solution Implemented

### 1. Added Debugging Logs
- **In `login()`**: Log temporary user storage
- **In `getUser()`**: Log what user is being returned
- **In `callApi()`**: Log the final URL being constructed

### 2. Fixed Race Condition in `initialize()`

**Before** (problematic):
```typescript
if (!sessionValid) {
  wx.setStorageSync('user', null); // Always clear cache
  this.currentUser = null;
}
```

**After** (safe):
```typescript
if (!sessionValid) {
  // Check if temporary user (login in progress)
  if (cachedUser && (cachedUser.nickname === 'temporary' || cachedUser.account === 'temporary')) {
    console.log('Temporary user detected, not clearing cache');
    // Don't interfere with ongoing login
  } else {
    // Only clear if no login in progress
    wx.setStorageSync('user', null);
    this.currentUser = null;
  }
}
```

### 3. Added Temporary User Markers
```typescript
const tempUser = {
  wechatId: res.code,
  code: res.code,
  nickname: 'temporary',  // Marker to identify temp user
  account: 'temporary'    // Marker to identify temp user
};
```

## Expected Behavior Now

### 1. Login Process
1. `wx.login()` → Get WeChat code
2. Store temporary user with code
3. `callApi()` → Use temporary user's `wechatId` as `code` parameter
4. API receives: `?code=REAL_WECHAT_CODE`
5. API exchanges code with WeChat → Get openid
6. API returns real user data

### 2. No More Race Conditions
- `initialize()` won't clear temporary users
- Temporary users are preserved during login
- `getUser()` will return the temporary user with the WeChat code

## Testing

With the added debugging, you should now see in console:
1. `"Temporary user stored: { wechatId: 'CODE', ... }"`
2. `"getUser: using stored user: { wechatId: 'CODE', ... }"`
3. `"callApi: using wechatId as code: CODE"`
4. `"callApi: final URL: ...?code=REAL_CODE&..."`

The API should now receive the actual WeChat temporary code and be able to process it correctly.
