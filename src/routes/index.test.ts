import { describe, expect, it, vi } from 'vitest'

vi.mock('../utils/pageTitle', () => ({
  setPageTitle: vi.fn(),
  setCanonicalUrl: vi.fn(),
}))

import { setCanonicalUrl, setPageTitle } from '../utils/pageTitle'
import { navigateTo } from './index'

const root = () => ({ innerHTML: '' }) as unknown as HTMLElement

describe('navigateTo', () => {
  it('desenha a página da rota e ajusta o endereço canônico', async () => {
    const element = root()

    expect(await navigateTo('/resume', element)).toBe(true)

    expect(element.innerHTML).toContain('cv-sheet')
    expect(setPageTitle).toHaveBeenCalledWith('Currículo')
    expect(setCanonicalUrl).toHaveBeenCalledWith('/resume')
  })

  it('rota desconhecida mostra "Página não encontrada"', async () => {
    const element = root()
    await navigateTo('/nao-existe', element)
    expect(element.innerHTML).toContain('Página não encontrada')
  })

  it('descarta o resultado se outra navegação já assumiu (página lenta não sobrescreve a nova)', async () => {
    const element = root()
    element.innerHTML = 'página nova'

    const drawn = await navigateTo('/resume', element, () => false)

    expect(drawn).toBe(false)
    expect(element.innerHTML).toBe('página nova')
  })
})
