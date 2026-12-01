import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import { afterAll, describe, expect, it } from 'vitest'
import { writeImages } from './images.ts'
import type { RepoSource } from './sources.ts'

const roots: string[] = []
afterAll(async () => {
  for (const root of roots) await rm(root, { recursive: true, force: true })
})

async function publicDir() {
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-images-'))
  roots.push(dir)
  await mkdir(join(dir, 'projects'))
  return dir
}

async function png(): Promise<Buffer> {
  return sharp({
    create: { width: 20, height: 10, channels: 3, background: '#d72638' },
  })
    .png()
    .toBuffer()
}

function source(files: Record<string, Buffer>): RepoSource {
  return {
    files: async () => Object.keys(files),
    readText: async () => null,
    readBinary: async (path) => files[path] ?? null,
  }
}

describe('writeImages', () => {
  it('converte as imagens para WebP numeradas', async () => {
    const dir = await publicDir()
    await writeImages(
      source({ 'a.png': await png(), 'b.png': await png() }),
      'proj',
      ['a.png', 'b.png'],
      dir,
    )

    expect((await readdir(join(dir, 'projects', 'proj'))).sort()).toEqual([
      '1.webp',
      '2.webp',
    ])
    expect(
      (await sharp(join(dir, 'projects', 'proj', '1.webp')).metadata()).format,
    ).toBe('webp')
  })

  it('se uma imagem falhar, as imagens já publicadas continuam intactas', async () => {
    const dir = await publicDir()
    await mkdir(join(dir, 'projects', 'proj'))
    await writeFile(join(dir, 'projects', 'proj', '1.webp'), 'antiga')

    await expect(
      writeImages(
        source({ 'a.png': await png() }),
        'proj',
        ['a.png', 'falta.png'],
        dir,
      ),
    ).rejects.toThrow(/não encontrada/)

    expect(existsSync(join(dir, 'projects', 'proj', '1.webp'))).toBe(true)
    expect((await readdir(join(dir, 'projects'))).sort()).toEqual(['proj']) // sem pasta temporária
  })

  it('sem imagens, remove a pasta do projeto', async () => {
    const dir = await publicDir()
    await mkdir(join(dir, 'projects', 'proj'))
    await writeFile(join(dir, 'projects', 'proj', '1.webp'), 'antiga')

    await writeImages(source({}), 'proj', [], dir)

    expect(existsSync(join(dir, 'projects', 'proj'))).toBe(false)
  })
})
