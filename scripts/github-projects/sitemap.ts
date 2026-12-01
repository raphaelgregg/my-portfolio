/** Páginas fixas do site (as de projeto vêm dos dados). */
const STATIC_PATHS = ['/', '/resume']

function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

/**
 * sitemap.xml com as páginas fixas e uma por projeto (/project/<slug>).
 * As experiências ficam de fora: os ids vêm do Firebase, não do código.
 */
export function buildSitemap(siteUrl: string, slugs: string[]): string {
  const paths = [
    ...STATIC_PATHS,
    ...slugs.map((slug) => `/project/${encodeURIComponent(slug)}`),
  ]
  const urls = paths
    .map((path) => `  <url><loc>${escapeXml(`${siteUrl}${path}`)}</loc></url>`)
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}
