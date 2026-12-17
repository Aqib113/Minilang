import { useContext } from 'react'
import { PlaybackContext } from './playbackContext'

export function usePlayback() {
  const context = useContext(PlaybackContext)
  if (!context) throw new Error('usePlayback must be used inside <PlaybackProvider>')
  return context
}

/** Scales an animation length (seconds) by the speed setting; 0 when jumping, so state changes are instant. */
export function useDuration() {
  const { animated, speed } = usePlayback()
  return (seconds: number) => (animated ? seconds / speed : 0)
}
