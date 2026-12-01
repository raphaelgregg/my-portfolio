import { mkdir, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { RepoSource } from './sources.ts'

const IMAGE_WIDTH = 1200
const IMAGE_QUALITY = 80

/**
 * Converte as imagens de um projeto para WebP em <publicDir>/projects/<slug>/.
 *
 * Gera tudo numa pasta temporária e só troca pela definitiva no fim: se uma
 * imagem falhar, as imagens que já estavam publicadas continuam intactas.
 */
export async function writeImages(
  source: RepoSource,
  slug: string,
  paths: string[],
  publicDir: string,
): Promise<void> {
  const projects = join(publicDir, 'projects')
  const directory = join(projects, slug)

  if (paths.length === 0) {
    await rm(directory, { recursive: true, force: true })
    return
  }

  const temporary = join(projects, `.${slug}.tmp`)
  await rm(temporary, { recursive: true, force: true })
  await mkdir(temporary, { recursive: true })

  try {
    for (const [index, path] of paths.entries()) {
      const original = await source.readBinary(path)
      if (!original) throw new Error(`Imagem ${slug}/${path} não encontrada`)

      await sharp(original)
        .resize({ width: IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: IMAGE_QUALITY })
        .toFile(join(temporary, `${index + 1}.webp`))
    }
  } catch (error) {
    await rm(temporary, { recursive: true, force: true })
    throw error
  }

  await rm(directory, { recursive: true, force: true })
  await rename(temporary, directory)
}
