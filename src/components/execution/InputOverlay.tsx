import { AnimatePresence, motion } from 'framer-motion'
import { CornerDownLeft, Keyboard } from 'lucide-react'
import { useState } from 'react'
import { formatScalar } from '../../lib/format'
import { useDuration, usePlayback } from '../../state/usePlayback'

/** Covers the whole execution panel while the program waits for the user to type a value. */
export function InputOverlay() {
  const { awaitingInput, snapshot, submitInput } = usePlayback()
  const dur = useDuration()
  const [text, setText] = useState('')
  const [wrong, setWrong] = useState(false)

  const action = snapshot?.action.type === 'input' ? snapshot.action : undefined
  const recorded = action ? formatScalar(action.value).replaceAll('"', '') : ''
  const lines = snapshot?.output.slice(-3) ?? []

  const submit = () => {
    const typed = text.trim() === '' ? recorded : text.trim()
    if (typed !== recorded) {
      setWrong(true)
      return
    }
    setWrong(false)
    submitInput()
  }

  return (
    <AnimatePresence>
      {awaitingInput && action && (
        <motion.div
          key={snapshot?.index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: dur(0.3) }}
          className="absolute inset-0 z-40 flex items-center justify-center bg-exec/85 p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96 }}
            transition={{ duration: dur(0.35), ease: 'easeOut' }}
            className="w-full max-w-md rounded-2xl border border-accent/70 bg-card p-4 shadow-[0_0_50px_-10px_var(--accent)]"
          >
            <div className="mb-3 rounded-lg border border-line bg-trace p-3 font-mono text-xs leading-relaxed">
              {lines.map((line, i) => (
                <p key={i} className="text-fg">
                  <span className="text-faint">&gt; </span>
                  {line}
                </p>
              ))}
            </div>

            <label className="mb-1.5 flex items-center gap-2 text-xs text-muted" htmlFor="program-input">
              <Keyboard size={13} className="text-accent" />
              The program is waiting for a value for <span className="font-mono text-accent">{action.label}</span>
            </label>
            <div className="flex gap-2">
              <input
                id="program-input"
                data-slot="input"
                autoFocus
                value={text}
                placeholder={recorded}
                onChange={(event) => {
                  setText(event.target.value)
                  setWrong(false)
                }}
                onKeyDown={(event) => event.key === 'Enter' && submit()}
                className="h-10 min-w-0 flex-1 select-text rounded-lg border border-line-strong bg-surface px-3 font-mono text-base outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={submit}
                className="flex h-10 items-center gap-1.5 rounded-lg bg-accent px-3 text-xs font-semibold text-chrome hover:brightness-110"
              >
                Enter <CornerDownLeft size={13} />
              </button>
            </div>
            <p className={`mt-2 text-[11px] ${wrong ? 'text-error' : 'text-faint'}`}>
              {wrong
                ? `This demo was recorded with ${recorded}. Real input arrives with the Python engine.`
                : `Press Enter to send ${recorded}.`}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
