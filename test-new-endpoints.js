// Test new endpoint mappings
class ApiAdapter {
  constructor() {
    this.routeMappings = [
      { pattern: /content\/getLanguageHash\/\?ln=([^&]+)/, transform: (url, match) => `content/getLanguageHash?ln=${match[1]}` },
      { pattern: /content\/logEnter\//, transform: () => 'content/logEnter', method: 'POST' },
      { pattern: /gallery\/get\/\?url=([^&]+)/, transform: (url, match) => `gallery/get?url=${match[1]}` },
      { pattern: /city\/getAll/, transform: () => 'city/getAll' },
      { pattern: /feed\/get\?/, transform: (url) => { const queryMatch = url.match(/\?(.+)$/); return `feed/get${queryMatch ? '?' + queryMatch[1] : ''}`; } },
      { pattern: /feed\/get2/, transform: () => 'feed/get2' },
      { pattern: /user\/getNotificationNB/, transform: () => 'user/getNotificationNB' }
    ];
  }

  adaptUrl(oldUrl) {
    const cleanUrl = oldUrl.startsWith('/') ? oldUrl.substring(1) : oldUrl;
    for (const mapping of this.routeMappings) {
      const match = cleanUrl.match(mapping.pattern);
      if (match) {
        const newUrl = mapping.transform(cleanUrl, match);
        return { url: newUrl, method: mapping.method };
      }
    }
    return { url: cleanUrl };
  }
}

const adapter = new ApiAdapter();
const testCases = [
  { url: 'content/getLanguageHash/?ln=en', expected: 'content/getLanguageHash?ln=en' },
  { url: 'content/logEnter/', expected: 'content/logEnter', method: 'POST' },
  { url: 'gallery/get/?url=pages/index/index', expected: 'gallery/get?url=pages/index/index' },
  { url: 'city/getAll', expected: 'city/getAll' },
  { url: 'feed/get?page=0&limit=20', expected: 'feed/get?page=0&limit=20' },
  { url: 'feed/get2', expected: 'feed/get2' },
  { url: 'user/getNotificationNB', expected: 'user/getNotificationNB' }
];

console.log('Testing new endpoint mappings:\n');
testCases.forEach(test => {
  const result = adapter.adaptUrl(test.url);
  const match = result.url === test.expected && (!test.method || result.method === test.method);
  console.log(`${match ? '✅' : '❌'} ${test.url} → ${result.url}${result.method ? ` (${result.method})` : ''}`);
});
