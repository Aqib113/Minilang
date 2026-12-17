import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getTraceForFile } from '../data/mockTraces'
import { buildHistory } from '../lib/history'
import { loopViewAt } from '../lib/loops'
import { EMPTY_SNAPSHOT } from '../lib/memoryView'
import { planStep, totalMs } from '../lib/stepPlan'
import { BASE_STEP_INTERVAL_MS } from '../types/settings'
import { PlaybackContext, type PlaybackValue } from './playbackContext'
import { useSettings } from './useSettings'
import { useStepTimeline } from './useStepTimeline'
import { useWorkspace } from './useWorkspace'

interface Position {
  index: number
  token: number
  animated: boolean
}

const START: Position = { index: -1, token: 0, animated: false }
const NO_HISTORY = new Map()
const NO_LOOP = { open: undefined, active: undefined, ending: false }

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const { activeFile } = useWorkspace()
  const { settings } = useSettings()
  const fileId = activeFile.id
  const speed = settings.animationSpeed

  const trace = useMemo(() => getTraceForFile(fileId), [fileId])
  const history = useMemo(() => (trace ? buildHistory(trace.snapshots) : NO_HISTORY), [trace])
  const total = trace?.snapshots.length ?? 0

  const [positions, setPositions] = useState<Record<string, Position>>({})
  const [autoplay, setAutoplay] = useState<{ fileId: string; on: boolean }>({ fileId, on: false })

  const position = positions[fileId] ?? START
  const index = Math.min(position.index, total - 1)
  const playing = autoplay.on && autoplay.fileId === fileId
  const snapshot = index >= 0 ? trace?.snapshots[index] : undefined
  const previous = (index > 0 ? trace?.snapshots[index - 1] : undefined) ?? EMPTY_SNAPSHOT
  const plan = useMemo(() => (snapshot ? planStep(snapshot, previous) : undefined), [snapshot, previous])
  const animated = position.animated && Boolean(snapshot)
  const loop = useMemo(() => (trace && index >= 0 ? loopViewAt(trace.snapshots, index) : NO_LOOP), [trace, index])

  // Steps that wait for the user stay in their read phase until the answer is given.
  const [answeredToken, setAnsweredToken] = useState(-1)
  const released = !plan?.gated || answeredToken === position.token
  const awaitingInput = animated && Boolean(plan?.gated) && !released
  const phase = useStepTimeline(plan, animated, speed, position.token, released)
  const submitInput = useCallback(() => setAnsweredToken(position.token), [position.token])

  const faultRevealed = Boolean(snapshot?.fault) && (phase === 'write' || phase === 'settled')

  const stopAutoplay = useCallback(() => setAutoplay({ fileId, on: false }), [fileId])

  const go = useCallback(
    (resolve: (current: number) => number, animate: boolean) => {
      setPositions((all) => {
        const current = all[fileId] ?? START
        const target = Math.max(-1, Math.min(total - 1, resolve(current.index)))
        if (target === current.index) return all
        return { ...all, [fileId]: { index: target, token: current.token + 1, animated: animate } }
      })
    },
    [fileId, total],
  )

  const next = useCallback(() => {
    stopAutoplay()
    go((current) => current + 1, true)
  }, [go, stopAutoplay])
  const back = useCallback(() => {
    stopAutoplay()
    go((current) => current - 1, false)
  }, [go, stopAutoplay])
  const reset = useCallback(() => {
    stopAutoplay()
    go(() => -1, false)
  }, [go, stopAutoplay])
  const jumpTo = useCallback(
    (target: number) => {
      stopAutoplay()
      go(() => target, false)
    },
    [go, stopAutoplay],
  )

  const togglePlay = useCallback(() => {
    if (playing) return stopAutoplay()
    if (total === 0) return
    if (index >= total - 1) go(() => -1, false)
    setAutoplay({ fileId, on: true })
  }, [playing, total, index, go, fileId, stopAutoplay])

  // Autoplay: wait for this step's choreography plus a short breath, then move on.
  useEffect(() => {
    if (!playing || awaitingInput) return
    const stepMs = plan ? (plan.gated ? plan.write : totalMs(plan)) : 300
    const timer = window.setTimeout(() => {
      if (index >= total - 1) stopAutoplay()
      else go((current) => current + 1, true)
    }, (stepMs + BASE_STEP_INTERVAL_MS) / speed)
    return () => window.clearTimeout(timer)
  }, [playing, awaitingInput, index, position.token, plan, speed, total, go, stopAutoplay])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'F5') togglePlay()
      else if (event.key === 'F10') (event.shiftKey ? back : next)()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [togglePlay, next, back])

  const value = useMemo<PlaybackValue>(
    () => ({
      trace,
      snapshot,
      previous,
      index,
      total,
      playing,
      animated,
      phase,
      faultRevealed,
      plan,
      loop,
      awaitingInput,
      token: position.token,
      speed,
      history,
      canBack: index >= 0,
      canNext: index < total - 1,
      next,
      back,
      reset,
      togglePlay,
      jumpTo,
      submitInput,
    }),
    [trace, snapshot, previous, index, total, playing, animated, phase, faultRevealed, plan, loop, awaitingInput, position.token, speed, history, next, back, reset, togglePlay, jumpTo, submitInput],
  )

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>
}
