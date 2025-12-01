/* Utility to ensure images in rich-text HTML are responsive.
   It injects inline styles into <img> and <image> tags when missing.
*/
export function makeImagesResponsive(html: string | any): string | any {
    if (!html) return html

    // If it's already an object (nodes array), try to walk and update img nodes
    if (typeof html === 'object') {
        try {
            const nodes = JSON.parse(JSON.stringify(html))
            const walk = (n: any) => {
                if (!n) return
                if (Array.isArray(n)) return n.forEach(walk)
                if (typeof n === 'object') {
                    if (n.name && (n.name.toLowerCase() === 'img' || n.name.toLowerCase() === 'image')) {
                        n.attrs = n.attrs || {}
                        const existingStyle = n.attrs.style || ''
                        if (!/max-?width\s*:/i.test(existingStyle) && !/width\s*=/i.test(existingStyle)) {
                            n.attrs.style = (existingStyle ? existingStyle + ';' : '') + 'max-width:100%;height:auto;display:block;margin:0 auto;'
                        }
                    }
                    // walk children
                    if (n.children) walk(n.children)
                }
            }
            walk(nodes)
            return nodes
        } catch (e) {
            // Fall through to string handling
        }
    }

    if (typeof html !== 'string') return html

    // Replace <img ...> and <image ...> tags
    return html.replace(/<(img|image)\b([^>]*)>/gi, (match, tag, attrs) => {
        const hasStyle = /\bstyle\s*=\s*(["']).*?\1/i.test(attrs)
        if (hasStyle) {
            // Append rules to existing style attribute if no width/max-width present
            return match.replace(/\bstyle\s*=\s*(["'])(.*?)\1/i, (m, q, v) => {
                if (/max-?width\s*:/i.test(v) || /\bwidth\s*=\s*/i.test(v)) return m
                return `style=${q}${v};max-width:100%;height:auto;display:block;margin:0 auto;${q}`
            })
        }
        // No style attribute: inject one
        return `<${tag} ${attrs} style="max-width:100%;height:auto;display:block;margin:0 auto;">`
    })
}

export default { makeImagesResponsive }
