export const CINESRC_COMMAND = 'cinesrc:command'
export const CINESRC_COMMANDS = Object.freeze([
  'play',
  'pause',
  'seek',
  'setVolume',
  'setMuted',
  'setPlaybackRate',
  'getCurrentTime',
  'getDuration',
  'getVolume',
  'getMuted',
  'getPaused',
  'getPlaybackRate',
])

export function createCinesrcBridge(iframe, allowedOrigin = 'https://cinesrc.st') {
  return {
    send(command, args = []) {
      if (!CINESRC_COMMANDS.includes(command)) throw new Error(`Unsupported CineSrc command: ${command}`)
      iframe?.contentWindow?.postMessage({ type: CINESRC_COMMAND, command, args }, allowedOrigin)
    },
  }
}

export function isCinesrcMessage(event, allowedOrigin = 'https://cinesrc.st') {
  return Boolean(event?.origin === allowedOrigin && event.data && typeof event.data === 'object')
}
