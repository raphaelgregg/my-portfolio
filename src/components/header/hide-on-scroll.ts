const HIDDEN_CLASS = 'is-hidden'
const HEADER_ID = 'hide-header'

/** Perto do topo o cabeçalho fica sempre visível. */
const ALWAYS_VISIBLE_UNTIL_PX = 80

/**
 * Esconde o cabeçalho ao rolar para baixo e o mostra ao rolar para cima.
 * O cabeçalho é renderizado a cada troca de página, então ele é buscado
 * a cada evento em vez de guardado.
 */
export function initHideOnScroll(): void {
  let lastScrollY = window.scrollY

  window.addEventListener(
    'scroll',
    () => {
      const header = document.getElementById(HEADER_ID)
      const scrollY = window.scrollY

      // Sem mudança vertical (ex.: rolagem horizontal): mantém o estado atual
      if (scrollY !== lastScrollY) {
        const isScrollingUp = scrollY < lastScrollY
        header?.classList.toggle(
          HIDDEN_CLASS,
          !isScrollingUp && scrollY > ALWAYS_VISIBLE_UNTIL_PX,
        )
      }
      lastScrollY = scrollY
    },
    { passive: true },
  )

  // Quem navega pelo teclado não pode cair em links escondidos: o foco o mostra
  document.addEventListener('focusin', (event) => {
    const target = event.target
    if (target instanceof Element && target.closest(`#${HEADER_ID}`)) {
      document.getElementById(HEADER_ID)?.classList.remove(HIDDEN_CLASS)
    }
  })
}
