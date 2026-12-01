/** Endereço público do site, sem barra no fim (usado em canonical, Open Graph e sitemap). */
export const SITE_URL = 'https://portfolio.rgregg.com.br'

/** "/project/x" → "https://portfolio.rgregg.com.br/project/x". */
export function absoluteUrl(pathname: string): string {
  return `${SITE_URL}${pathname.startsWith('/') ? pathname : `/${pathname}`}`
}
