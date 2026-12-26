import test from 'node:test'
import assert from 'node:assert/strict'
import { buildCinesrcEmbedUrl, CINESRC_ORIGIN } from '../src/player/adapters/cinesrc.js'
import { mergePlayerTheme, themeToCssVariables } from '../src/player/theme.js'
import { isCinesrcMessage, createCinesrcBridge } from '../src/player/postMessageBridge.js'
import { CINESRC_EVENTS } from '../src/player/events.js'

test('builds movie and TV upstream embed URLs', () => {
  assert.equal(buildCinesrcEmbedUrl('movie', '1084242'), `${CINESRC_ORIGIN}/embed/movie/1084242`)
  assert.equal(
    buildCinesrcEmbedUrl('tv', '1396', '?s=1&e=1'),
    `${CINESRC_ORIGIN}/embed/tv/1396?s=1&e=1`,
  )
})

test('rejects invalid TMDB IDs and media types', () => {
  assert.throws(() => buildCinesrcEmbedUrl('movie', 'not-id'))
  assert.throws(() => buildCinesrcEmbedUrl('music', '1084242'))
})

test('merges theme overrides without losing defaults', () => {
  const theme = mergePlayerTheme({ accent: '#123456', controlBar: { height: 70 } })
  assert.equal(theme.accent, '#123456')
  assert.equal(theme.controlBar.height, 70)
  assert.equal(theme.controlBar.position, 'bottom')
  assert.ok(themeToCssVariables(theme)['--player-control-height'])
})

test('accepts only authenticated-origin object messages', () => {
  assert.equal(isCinesrcMessage({ origin: CINESRC_ORIGIN, data: { type: 'cinesrc:ready' } }), true)
  assert.equal(isCinesrcMessage({ origin: 'https://example.com', data: { type: 'cinesrc:ready' } }), false)
  assert.equal(isCinesrcMessage({ origin: CINESRC_ORIGIN, data: null }), false)
})

test('serializes supported player commands', () => {
  let posted
  const bridge = createCinesrcBridge({
    contentWindow: {
      postMessage(message, origin) {
        posted = { message, origin }
      },
    },
  })
  bridge.send('seek', [120])
  assert.deepEqual(posted, {
    origin: CINESRC_ORIGIN,
    message: { type: 'cinesrc:command', command: 'seek', args: [120] },
  })
})

test('exports the complete documented CineSrc event names', () => {
  assert.ok(CINESRC_EVENTS.includes('cinesrc:ready'))
  assert.ok(CINESRC_EVENTS.includes('cinesrc:nextepisode'))
  assert.ok(CINESRC_EVENTS.includes('cinesrc:response'))
  assert.equal(CINESRC_EVENTS.length, 16)
})
