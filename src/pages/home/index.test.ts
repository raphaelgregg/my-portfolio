import { describe, expect, it, vi } from 'vitest'

// Firebase indisponível: toda leitura devolve null
vi.mock('../../services/firebaseService', () => ({
  getDataFromFirebase: async () => null,
}))

import { Home } from './index'

const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')

describe('Home sem o Firebase', () => {
  it('a apresentação continua completa, sem nome ou universidade vazios', async () => {
    const text = textOf(await Home())

    expect(text).toContain('Eu sou o Gregg,')
    expect(text).toContain('formado pela UNAMA')
    expect(text).not.toMatch(/Eu sou o ,|formado pela\s+Atualmente/)
    expect(text).not.toMatch(/undefined|null/)
  })

  it('os projetos e o contato continuam aparecendo', async () => {
    const text = textOf(await Home())

    expect(text).toContain('Projetos')
    expect(text).toContain('Contato')
    expect(text).toContain('raphaelgregg@gmail.com')
  })
})
