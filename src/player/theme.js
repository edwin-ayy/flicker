export const defaultPlayerTheme = {
  accent: '#e50914',
  background: '#000000',
  surface: 'rgba(12, 12, 12, 0.92)',
  text: '#ffffff',
  mutedText: 'rgba(255, 255, 255, 0.72)',
  controlBar: { height: 54, position: 'bottom', padding: 16, opacity: 0.92 },
  timeline: { height: 4, bufferedColor: 'rgba(255, 255, 255, 0.28)', hoverHeight: 8 },
  playButton: { size: 68, borderRadius: '50%', background: '#ffffff', iconColor: '#111111' },
  animation: { duration: 180, easing: 'ease-out' },
  fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
}

export function mergePlayerTheme(theme = {}) {
  return {
    ...defaultPlayerTheme,
    ...theme,
    controlBar: { ...defaultPlayerTheme.controlBar, ...(theme.controlBar || {}) },
    timeline: { ...defaultPlayerTheme.timeline, ...(theme.timeline || {}) },
    playButton: { ...defaultPlayerTheme.playButton, ...(theme.playButton || {}) },
    animation: { ...defaultPlayerTheme.animation, ...(theme.animation || {}) },
  }
}

export function themeToCssVariables(theme) {
  const resolved = mergePlayerTheme(theme)
  return {
    '--player-accent': resolved.accent,
    '--player-background': resolved.background,
    '--player-surface': resolved.surface,
    '--player-text': resolved.text,
    '--player-muted-text': resolved.mutedText,
    '--player-control-height': `${resolved.controlBar.height}px`,
    '--player-control-padding': `${resolved.controlBar.padding}px`,
    '--player-timeline-height': `${resolved.timeline.height}px`,
    '--player-buffered': resolved.timeline.bufferedColor,
    '--player-play-size': `${resolved.playButton.size}px`,
    '--player-font': resolved.fontFamily,
  }
}
