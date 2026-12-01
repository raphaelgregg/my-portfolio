import { absoluteUrl } from './siteUrl'

const SITE_NAME = 'Raphael Gregg'
const DEFAULT_TITLE = `${SITE_NAME} | Desenvolvedor Front-end`

/** Atualiza o título da aba a cada página (a SPA só tem um index.html). */
export function setPageTitle(pageTitle?: string): void {
  document.title = pageTitle ? `${pageTitle} | ${SITE_NAME}` : DEFAULT_TITLE
}

/**
 * Aponta o canonical e o og:url para o endereço da página atual: sem isto,
 * todas as rotas da SPA declarariam a home como endereço canônico.
 */
export function setCanonicalUrl(pathname: string): void {
  const url = absoluteUrl(pathname)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  document
    .querySelector('meta[property="og:url"]')
    ?.setAttribute('content', url)
}
