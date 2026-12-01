/**
 * Plano B para imagens que não carregam, sem atributos onclick/onerror inline
 * (que impediriam uma Content-Security-Policy estrita). O HTML marca a imagem:
 *
 *   data-fallback="remove"       remove a imagem
 *   data-fallback="placeholder"  esconde a imagem e mostra o irmão seguinte
 */
export function handleImageError(event: Event): void {
  const image = event.target
  if (!(image instanceof HTMLImageElement)) return

  const mode = image.dataset.fallback
  if (mode === 'remove') {
    image.remove()
  } else if (mode === 'placeholder') {
    image.hidden = true
    const placeholder = image.nextElementSibling
    if (placeholder instanceof HTMLElement) placeholder.hidden = false
  }
}

/** Erros de carregamento não "borbulham": por isso a escuta é na fase de captura. */
export function setupImageFallback(): void {
  document.addEventListener('error', handleImageError, true)
}
