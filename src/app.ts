import { ChevronLeft, ChevronRight, createIcons, FileDown } from 'lucide'
import { setupCarousels } from './components/carousel'
import { initHideOnScroll } from './components/header/hide-on-scroll'
import { setupCurriculumDownload, setupResumePager } from './pages/resume'
import { Loading } from './pages/status'
import { navigateTo } from './routes'
import { findHashTarget } from './utils/hash'
import { setupImageFallback } from './utils/imageFallback'

import './styles/main.css'

/** Só mostra "Carregando…" se a página demorar; carregamentos rápidos não piscam. */
const LOADING_DELAY_MS = 250

/** Link interno que deve ser tratado pelo roteador (sem recarregar a página). */
function getInternalLink(event: MouseEvent): HTMLAnchorElement | null {
  const link = (event.target as Element).closest('a')
  const isPlainLeftClick =
    event.button === 0 &&
    !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)

  if (!link || !isPlainLeftClick || link.target === '_blank') return null
  return link.origin === window.location.origin ? link : null
}

/** Vai para a âncora da URL (#projetos) ou, sem âncora, para o topo. */
function scrollToHashOrTop() {
  const target = findHashTarget(window.location.hash, document)

  if (target) target.scrollIntoView()
  else window.scrollTo({ top: 0, behavior: 'instant' })
}

/** Leva o foco ao conteúdo para leitores de tela, já que a página não recarrega. */
function focusMainContent() {
  const main = document.getElementById('conteudo')
  main?.setAttribute('tabindex', '-1')
  main?.focus({ preventScroll: true })
}

export function createApp(rootElement: HTMLElement) {
  // Cada navegação ganha um número: só a mais recente pode desenhar a página
  let navigationId = 0
  let loadingTimer: number | undefined

  /** Renderiza a página e liga o que depende do HTML recém-criado. */
  const render = async (): Promise<boolean> => {
    const id = ++navigationId
    const isCurrent = () => id === navigationId

    window.clearTimeout(loadingTimer)
    loadingTimer = window.setTimeout(() => {
      if (isCurrent()) rootElement.innerHTML = Loading()
    }, LOADING_DELAY_MS)

    const drawn = await navigateTo(
      window.location.pathname,
      rootElement,
      isCurrent,
    )
    if (!drawn) return false // outra navegação assumiu: ela cuida do resto

    window.clearTimeout(loadingTimer)
    setupCurriculumDownload()
    setupResumePager()
    setupCarousels()
    createIcons({ icons: { FileDown, ChevronLeft, ChevronRight } })
    return true
  }

  /** Depois de desenhar a página: rola e leva o foco; erros não ficam sem tratamento. */
  const afterRender = (drawn: boolean, moveFocus: boolean) => {
    if (!drawn) return
    scrollToHashOrTop()
    if (moveFocus) focusMainContent()
  }

  // Navegação interna sem recarregar a página
  document.addEventListener('click', (event) => {
    const link = getInternalLink(event)
    if (!link) return

    const isSamePage = link.pathname === window.location.pathname

    // Âncora na mesma página: o navegador já rola até ela
    if (isSamePage && link.hash) return

    event.preventDefault()

    // Clicar no link da página em que já está não cria uma entrada nova no histórico
    if (link.href !== window.location.href) {
      history.pushState(null, '', link.href)
    }

    if (isSamePage) {
      scrollToHashOrTop()
      return
    }

    render()
      .then((drawn) => afterRender(drawn, true))
      .catch((error) => console.error('Erro ao navegar:', error))
  })

  // Botões voltar/avançar do navegador
  window.addEventListener('popstate', () => {
    render()
      .then((drawn) => afterRender(drawn, false))
      .catch((error) => console.error('Erro ao navegar:', error))
  })

  setupImageFallback()
  initHideOnScroll()
  render()
    .then((drawn) => {
      if (drawn && window.location.hash) scrollToHashOrTop()
    })
    .catch((error) => console.error('Erro ao carregar a página:', error))
}
