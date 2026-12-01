import { describe, expect, it } from 'vitest'
import { buildSitemap } from './sitemap.ts'

describe('buildSitemap', () => {
  const xml = buildSitemap('https://exemplo.com.br', [
    'meu-projeto',
    'com espaço',
  ])

  it('lista as páginas fixas e uma por projeto', () => {
    expect(xml).toContain('<loc>https://exemplo.com.br/</loc>')
    expect(xml).toContain('<loc>https://exemplo.com.br/resume</loc>')
    expect(xml).toContain(
      '<loc>https://exemplo.com.br/project/meu-projeto</loc>',
    )
  })

  it('codifica o slug na URL', () => {
    expect(xml).toContain('/project/com%20espa%C3%A7o')
  })

  it('é um XML de sitemap válido na forma', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    )
    expect(xml.trimEnd().endsWith('</urlset>')).toBe(true)
  })
})
