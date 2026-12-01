interface HasElementById<T> {
  getElementById(id: string): T | null
}

/**
 * Elemento da âncora da URL ("#projetos"), ou null se não existir.
 * Usa getElementById em vez de querySelector: hashes como "#1" ou "#a:b" não
 * são seletores válidos e fariam o querySelector lançar um erro.
 */
export function findHashTarget<T>(
  hash: string,
  doc: HasElementById<T>,
): T | null {
  if (!hash.startsWith('#') || hash.length < 2) return null

  let id = hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {
    // URL malformada (ex.: "%E0%A4%A"): usa o texto como está
  }
  return doc.getElementById(id)
}
