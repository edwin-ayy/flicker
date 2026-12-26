import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const production = process.argv.includes('--production')
const port = Number(process.env.PORT || 4173)
const upstreamOrigin = 'https://cinesrc.st'

const validateEmbed = (kind, id, query) => {
  if (!['movie', 'tv'].includes(kind)) return { valid: false, error: 'Content type must be movie or tv' }
  if (!/^\d+$/.test(id || '') || Number(id) < 1) return { valid: false, error: 'TMDB ID must be a positive integer' }
  const params = new URLSearchParams(query)
  if (kind === 'tv') {
    const season = params.get('s') || params.get('season')
    const episode = params.get('e') || params.get('episode')
    if (season !== null && (!/^\d+$/.test(season) || Number(season) < 1)) return { valid: false, error: 'Season must be a positive integer' }
    if (episode !== null && (!/^\d+$/.test(episode) || Number(episode) < 1)) return { valid: false, error: 'Episode must be a positive integer' }
  }
  if (params.has('seek') && (!/^\d+$/.test(params.get('seek')) || Number(params.get('seek')) < 1 || Number(params.get('seek')) > 99)) return { valid: false, error: 'seek must be between 1 and 99 seconds' }
  if (params.has('t') && !/^\d+$/.test(params.get('t'))) return { valid: false, error: 'Start time must be an integer number of seconds' }
  if (params.has('color') && !/^#?[0-9a-f]{6}$/i.test(params.get('color'))) return { valid: false, error: 'color must be a six-digit hex value' }
  for (const name of ['autoplay', 'muted', 'controls', 'autonext', 'autoskip', 'prioritize', 'continueprompt']) {
    if (params.has(name) && !['true', 'false'].includes(params.get(name).toLowerCase())) return { valid: false, error: `${name} must be true or false` }
  }
  if (params.has('quality') && !['1080', '720', '480'].includes(params.get('quality'))) return { valid: false, error: 'quality must be 1080, 720, or 480' }
  return { valid: true, upstreamUrl: `${upstreamOrigin}/embed/${kind}/${id}${params.size ? `?${params}` : ''}` }
}

let vite
if (!production) {
  const { createServer } = await import('vite')
  vite = await createServer({ root: __dirname, server: { middlewareMode: true } })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  if (url.pathname.startsWith('/api/embed/')) {
    const match = url.pathname.match(/^\/api\/embed\/(movie|tv)\/(\d+)$/)
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    if (!match) {
      res.statusCode = 400
      res.end(JSON.stringify({ valid: false, error: 'Use /api/embed/movie/:tmdbId or /api/embed/tv/:tmdbId' }))
      return
    }
    res.end(JSON.stringify(validateEmbed(match[1], match[2], url.search)))
    return
  }

  if (url.pathname === '/api/health') {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ ok: true, upstream: upstreamOrigin }))
    return
  }

  if (!production) {
    vite.middlewares(req, res)
    return
  }

  const fs = await import('node:fs/promises')
  let file = path.join(__dirname, 'dist', url.pathname === '/' ? 'index.html' : url.pathname)
  try {
    const stat = await fs.stat(file)
    if (stat.isDirectory()) file = path.join(file, 'index.html')
  } catch {
    file = path.join(__dirname, 'dist', 'index.html')
  }
  try {
    const content = await fs.readFile(file)
    const ext = path.extname(file)
    res.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' }[ext] || 'application/octet-stream')
    res.end(content)
  } catch {
    res.statusCode = 404
    res.end('Not found')
  }
})

server.listen(port, '0.0.0.0', () => {
  console.log(`CineSrc recreation running at http://localhost:${port}`)
})
