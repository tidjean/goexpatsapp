// Quick test harness to reproduce app.callApi transformUrl + like normalization

function transformUrl(url) {
    const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
    const patterns = [
        { pattern: /^event(?:\/get)?\/?id=(\d+)/, transform: (m) => `events/${m[1]}` },
        { pattern: /^event\/getAll\/$/, transform: () => 'events' },
        { pattern: /^event\/search\/$/, transform: () => 'events' },
        { pattern: /^event\/like\/?id=(\d+)/, transform: (m) => `events/${m[1]}/like`, method: 'POST' },
        { pattern: /^place(?:\/get)?\/?id=(\d+)/, transform: (m) => `places/${m[1]}` },
        { pattern: /^place\/getAll\//, transform: (m) => `places${m[1] ? '?' + m[1] : ''}` },
        { pattern: /^place\/like\/?id=(\d+)/, transform: (m) => `places/${m[1]}/like`, method: 'POST' },
        { pattern: /^classified\/get\/?\?id=(\d+)/, transform: (m) => `classifieds/${m[1]}` },
        { pattern: /^classified\/like\/?id=(\d+)/, transform: (m) => `classifieds/${m[1]}/like`, method: 'POST' },
        { pattern: /^article\/like\/?id=(\d+)/, transform: (m) => `articles/${m[1]}/like`, method: 'POST' }
    ];

    for (const p of patterns) {
        const match = cleanUrl.match(p.pattern);
        if (match) {
            return { url: p.transform(match), method: p.method };
        }
    }
    return { url: cleanUrl };
}

function normalizeLike(url, method) {
    try {
        const likeRegex = /^(?:\/?)(event|place|classified|article)s?\/(\d+)\/like(.*)$/;
        const m = (url || '').match(likeRegex);
        if (m) {
            const singular = m[1];
            const id = m[2];
            const tail = m[3] || '';
            const pluralMap = { event: 'events', place: 'places', classified: 'classifieds', article: 'articles' };
            const plural = pluralMap[singular] || (singular + 's');
            return { url: `${plural}/${id}/like${tail}`, method: method || 'POST' };
        }
    } catch (e) {
        // noop
    }
    return { url, method };
}

const cases = [
    'events/12430/like',
    'event/12430/like',
    '/event/12430/like',
    'places/321/like',
    'place/321/like',
    'classified/55/like',
    'classifieds/55/like',
    'article/7/like',
    'articles/7/like',
    'event/like/?id=12430',
    'place/like/?id=321',
    'classified/like/?id=55'
];

console.log('Running tests for transformUrl + normalizeLike');
for (const c of cases) {
    const t = transformUrl(c);
    const n = normalizeLike(t.url, t.method);
    console.log('INPUT:', c.padEnd(30), '-> transformed:', (t.url + (t.method ? ' {' + t.method + '}' : '')).padEnd(30), '-> normalized:', (n.url + (n.method ? ' {' + n.method + '}' : '')));
}
