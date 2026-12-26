export const CINESRC_ORIGIN = 'https://cinesrc.st'

export function buildCinesrcEmbedUrl(kind, id, search = '') {
  if (!['movie', 'tv'].includes(kind)) throw new Error('Content type must be movie or tv')
  if (!/^\d+$/.test(id || '') || Number(id) < 1) throw new Error('TMDB ID must be a positive integer')
  const suffix = search.startsWith('?') ? search : search ? `?${search}` : ''
  return `${CINESRC_ORIGIN}/embed/${kind}/${id}${suffix}`
}
