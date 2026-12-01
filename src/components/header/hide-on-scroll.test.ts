import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initHideOnScroll } from './hide-on-scroll'

type Listener = (event?: unknown) => void

const classes = new Set<string>()
const header = {
  classList: {
    toggle: (name: string, force: boolean) =>
      force ? classes.add(name) : classes.delete(name),
    remove: (name: string) => classes.delete(name),
  },
}
const listeners: Record<string, Listener> = {}
const windowStub = { scrollY: 0, addEventListener: vi.fn() }

class FakeElement {
  closest(selector: string) {
    return selector === '#hide-header' ? header : null
  }
}

function scrollTo(y: number) {
  windowStub.scrollY = y
  listeners.scroll()
}

beforeEach(() => {
  classes.clear()
  windowStub.scrollY = 0
  windowStub.addEventListener.mockImplementation(
    (type: string, listener: Listener) => {
      listeners[type] = listener
    },
  )
  vi.stubGlobal('window', windowStub)
  vi.stubGlobal('Element', FakeElement)
  vi.stubGlobal('document', {
    getElementById: () => header,
    addEventListener: (type: string, listener: Listener) => {
      listeners[type] = listener
    },
  })
  initHideOnScroll()
})

describe('initHideOnScroll', () => {
  it('esconde ao rolar para baixo e mostra ao rolar para cima', () => {
    scrollTo(300)
    expect(classes.has('is-hidden')).toBe(true)

    scrollTo(250)
    expect(classes.has('is-hidden')).toBe(false)
  })

  it('perto do topo fica sempre visível', () => {
    scrollTo(40)
    expect(classes.has('is-hidden')).toBe(false)
  })

  it('evento sem mudança vertical mantém o estado atual', () => {
    scrollTo(300)
    scrollTo(300)
    expect(classes.has('is-hidden')).toBe(true)
  })

  it('o foco do teclado em um link do cabeçalho o mostra', () => {
    scrollTo(300)
    expect(classes.has('is-hidden')).toBe(true)

    listeners.focusin({ target: new FakeElement() })
    expect(classes.has('is-hidden')).toBe(false)
  })
})
