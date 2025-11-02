/**
 * Quick test for API Adapter transformations
 * Run: node test-adapter.js
 */

// Mock the ApiAdapter class for testing
class ApiAdapter {
  constructor() {
    this.routeMappings = [
      // Classifieds
      {
        pattern: /classified\/get\/\?id=(\d+)/,
        transform: (url, match) => `classifieds/${match[1]}`
      },
      {
        pattern: /classified\/add\//,
        transform: () => 'classifieds',
        method: 'POST'
      },
      {
        pattern: /classified\/edit\//,
        transform: () => 'classifieds',
        method: 'PUT'
      },
      {
        pattern: /classified\/prepaid\/\?id=(\d+)/,
        transform: (url, match) => `classifieds/${match[1]}/payment`,
        method: 'POST'
      },
      {
        pattern: /classified\/sold\/\?id=(\d+)/,
        transform: (url, match) => `classifieds/${match[1]}/mark-sold`,
        method: 'POST'
      },
      {
        pattern: /classified\/getObjectSwap\//,
        transform: () => 'classifieds/swap-items'
      },
      {
        pattern: /classified\/getSwap\/\?id=(\d+)/,
        transform: (url, match) => `classifieds/${match[1]}/swap-items`
      },
      {
        pattern: /classified\/swapAction\/\?from_id=(\d+)&to_id=(\d+)&status=([^&]+)/,
        transform: (url, match) => `classifieds/${match[1]}/swap/${match[2]}?status=${match[3]}`,
        method: 'POST'
      },
      {
        pattern: /classified\/changeSwapActionStatus\/\?id=(\d+)&status=([^&]+)/,
        transform: (url, match) => `classifieds/${match[1]}/swap-status?status=${match[2]}`,
        method: 'POST'
      },
      {
        pattern: /classified\/search\//,
        transform: () => 'classifieds'
      },
      {
        pattern: /classified\/getCategories\//,
        transform: () => 'classifieds/categories'
      },
      {
        pattern: /classified\/getCharities\//,
        transform: () => 'classifieds/charities'
      },
      {
        pattern: /classified\/getMainTagsAPI\//,
        transform: () => 'classifieds/types'
      }
    ];
  }

  adaptUrl(oldUrl) {
    const cleanUrl = oldUrl.startsWith('/') ? oldUrl.substring(1) : oldUrl;
    
    for (const mapping of this.routeMappings) {
      const match = cleanUrl.match(mapping.pattern);
      if (match) {
        const newUrl = mapping.transform(cleanUrl, match);
        return {
          url: newUrl,
          method: mapping.method
        };
      }
    }
    
    console.warn(`[API Adapter] No mapping found for: ${oldUrl}`);
    return { url: cleanUrl };
  }

  adaptResponse(response) {
    if (response && response.data !== undefined && response.obj === undefined) {
      return {
        ...response,
        obj: response.data,
        success: response.success !== undefined ? response.success : true
      };
    }
    return response;
  }
}

// Test cases
const adapter = new ApiAdapter();
const testCases = [
  { oldUrl: 'classified/get/?id=123', expectedUrl: 'classifieds/123', expectedMethod: undefined },
  { oldUrl: 'classified/add/', expectedUrl: 'classifieds', expectedMethod: 'POST' },
  { oldUrl: 'classified/edit/', expectedUrl: 'classifieds', expectedMethod: 'PUT' },
  { oldUrl: 'classified/prepaid/?id=456', expectedUrl: 'classifieds/456/payment', expectedMethod: 'POST' },
  { oldUrl: 'classified/sold/?id=789', expectedUrl: 'classifieds/789/mark-sold', expectedMethod: 'POST' },
  { oldUrl: 'classified/getObjectSwap/', expectedUrl: 'classifieds/swap-items', expectedMethod: undefined },
  { oldUrl: 'classified/getSwap/?id=111', expectedUrl: 'classifieds/111/swap-items', expectedMethod: undefined },
  { oldUrl: 'classified/getCategories/', expectedUrl: 'classifieds/categories', expectedMethod: undefined },
  { oldUrl: 'classified/getCharities/', expectedUrl: 'classifieds/charities', expectedMethod: undefined },
  { oldUrl: 'classified/getMainTagsAPI/', expectedUrl: 'classifieds/types', expectedMethod: undefined }
];

console.log('🧪 Testing API Adapter Transformations\n');
let passed = 0;
let failed = 0;

testCases.forEach((test, index) => {
  const result = adapter.adaptUrl(test.oldUrl);
  const urlMatch = result.url === test.expectedUrl;
  const methodMatch = result.method === test.expectedMethod;
  
  if (urlMatch && methodMatch) {
    console.log(`✅ Test ${index + 1}: ${test.oldUrl}`);
    console.log(`   → ${result.url}${result.method ? ` (${result.method})` : ''}`);
    passed++;
  } else {
    console.log(`❌ Test ${index + 1}: ${test.oldUrl}`);
    console.log(`   Expected: ${test.expectedUrl}${test.expectedMethod ? ` (${test.expectedMethod})` : ''}`);
    console.log(`   Got:      ${result.url}${result.method ? ` (${result.method})` : ''}`);
    failed++;
  }
  console.log();
});

console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);

// Test response adaptation
console.log('Testing Response Adaptation:');
const laravelResponse = { success: true, data: { id: 1, name: 'Test Item' } };
const adaptedResponse = adapter.adaptResponse(laravelResponse.data);
console.log('Laravel response:', laravelResponse.data);
console.log('Adapted response:', adaptedResponse);
console.log('Has obj field:', !!adaptedResponse.obj);
console.log('Has success field:', !!adaptedResponse.success);
