import { afterEach, describe, expect, it, vi } from 'vitest'
import { handleImageError } from './imageFallback'

/** Elementos mínimos: o ambiente de testes não tem DOM. */
class FakeElement {
  hidden = true
}
class FakeImage extends FakeElement {
  dataset: Record<string, string>
  removed = false
  nextElementSibling: FakeElement | null

  constructor(fallback?: string, sibling: FakeElement | null = null) {
    super()
    this.hidden = false
    this.dataset = fallback ? { fallback } : {}
    this.nextElementSibling = sibling
  }

  remove() {
    this.removed = true
  }
}

vi.stubGlobal('HTMLImageElement', FakeImage)
vi.stubGlobal('HTMLElement', FakeElement)

afterEach(() => vi.clearAllMocks())

const errorOn = (target: unknown) => ({ target }) as unknown as Event

describe('handleImageError', () => {
  it('data-fallback="remove" remove a imagem', () => {
    const image = new FakeImage('remove')
    handleImageError(errorOn(image))
    expect(image.removed).toBe(true)
  })

  it('data-fallback="placeholder" esconde a imagem e mostra o irmão seguinte', () => {
    const placeholder = new FakeElement()
    const image = new FakeImage('placeholder', placeholder)

    handleImageError(errorOn(image))

    expect(image.hidden).toBe(true)
    expect(placeholder.hidden).toBe(false)
    expect(image.removed).toBe(false)
  })

  it('imagens sem data-fallback e alvos que não são imagem ficam como estão', () => {
    const image = new FakeImage()
    handleImageError(errorOn(image))
    expect(image.removed).toBe(false)
    expect(image.hidden).toBe(false)

    expect(() => handleImageError(errorOn({}))).not.toThrow()
  })
})
