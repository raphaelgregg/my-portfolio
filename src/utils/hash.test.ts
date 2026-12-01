import { describe, expect, it } from 'vitest'
import { findHashTarget } from './hash'

const doc = (ids: string[]) => ({
  getElementById: (id: string) => (ids.includes(id) ? { id } : null),
})

describe('findHashTarget', () => {
  it('acha o elemento da âncora', () => {
    expect(findHashTarget('#projetos', doc(['projetos']))).toEqual({
      id: 'projetos',
    })
  })

  it('hashes que não são seletores válidos não lançam erro', () => {
    for (const hash of ['#1', '#a:b', '#.x', '#%', '#%E0%A4%A']) {
      expect(() => findHashTarget(hash, doc([]))).not.toThrow()
      expect(findHashTarget(hash, doc([]))).toBeNull()
    }
  })

  it('decodifica a âncora antes de procurar', () => {
    expect(findHashTarget('#se%C3%A7%C3%A3o', doc(['seção']))).toEqual({
      id: 'seção',
    })
  })

  it('sem hash (ou só "#"), devolve null', () => {
    expect(findHashTarget('', doc(['x']))).toBeNull()
    expect(findHashTarget('#', doc(['x']))).toBeNull()
  })
})
