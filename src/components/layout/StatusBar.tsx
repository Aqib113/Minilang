import { useSettings } from '../../state/useSettings'

interface StatusBarProps {
  errors: number
}

export function StatusBar({ errors }: StatusBarProps) {
  const { settings } = useSettings()

  return (
    <footer className="flex h-6 shrink-0 items-center justify-between border-t border-line bg-chrome px-3 text-[11px] text-muted">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-stack" />
          MiniLang Ready
        </span>
        <span className="h-3 w-px bg-line" />
        <span>Beginner Mode</span>
      </div>
      <div className="flex items-center gap-4">
        <span className={errors ? 'text-error' : undefined}>
          {errors} {errors === 1 ? 'Error' : 'Errors'}
        </span>
        <span>0 Warnings</span>
        <span>UTF-8</span>
        <span>Spaces: 4</span>
        <span>Font {settings.editorFontSize}px</span>
        <span className="font-medium text-accent">MiniLang VM · offline</span>
      </div>
    </footer>
  )
}
