import { useRef, useState, type ReactNode } from 'react'
import { useEffect } from 'react'

interface ScaledStageProps {
  width: number
  height: number
  children: ReactNode
}

/** Lays children out in a fixed design size and scales it to the available width. */
export function ScaledStage({ width, height, children }: ScaledStageProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const observer = new ResizeObserver(() => setScale(host.clientWidth / width))
    observer.observe(host)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={hostRef} className="w-full overflow-hidden" style={{ height: height * scale }}>
      <div className="relative" style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
        {children}
      </div>
    </div>
  )
}
