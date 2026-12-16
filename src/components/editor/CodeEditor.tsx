import Editor, { type BeforeMount, type OnMount } from '@monaco-editor/react'
import { useEffect, useRef } from 'react'
import { applyMiniLangTheme, MINILANG_ID, MINILANG_THEME } from '../../lib/miniLangLanguage'
import '../../lib/monacoSetup'
import { useSettings } from '../../state/useSettings'
import type { MiniFile } from '../../types/files'

type MonacoApi = Parameters<BeforeMount>[0]
type CodeEditorInstance = Parameters<OnMount>[0]

interface CodeEditorProps {
  file: MiniFile
  activeLine?: number
  error?: { line: number; message: string }
  onChange: (source: string) => void
}

export function CodeEditor({ file, activeLine, error, onChange }: CodeEditorProps) {
  const { settings } = useSettings()
  const editorRef = useRef<CodeEditorInstance | null>(null)
  const monacoRef = useRef<MonacoApi | null>(null)
  const decorationsRef = useRef<ReturnType<CodeEditorInstance['createDecorationsCollection']> | null>(null)

  const refreshDecorations = () => {
    const editor = editorRef.current
    const monaco = monacoRef.current
    const model = editor?.getModel()
    if (!editor || !monaco || !model) return

    const lineCount = model.getLineCount()
    const decorations: Parameters<CodeEditorInstance['createDecorationsCollection']>[0] = []

    if (activeLine && activeLine <= lineCount) {
      decorations.push({
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'ml-active-line',
          linesDecorationsClassName: 'ml-active-bar',
          lineNumberClassName: 'ml-active-number',
        },
      })
    }
    if (error && error.line <= lineCount) {
      decorations.push({
        range: new monaco.Range(error.line, 1, error.line, 1),
        options: {
          isWholeLine: true,
          className: 'ml-error-line',
          glyphMarginClassName: 'ml-error-glyph',
          glyphMarginHoverMessage: { value: error.message },
        },
      })
    }

    decorationsRef.current?.clear()
    decorationsRef.current = editor.createDecorationsCollection(decorations)

    monaco.editor.setModelMarkers(
      model,
      'minilang',
      error && error.line <= lineCount
        ? [
            {
              severity: monaco.MarkerSeverity.Error,
              message: error.message,
              startLineNumber: error.line,
              startColumn: model.getLineFirstNonWhitespaceColumn(error.line),
              endLineNumber: error.line,
              endColumn: model.getLineMaxColumn(error.line),
            },
          ]
        : [],
    )
  }

  useEffect(refreshDecorations)

  useEffect(() => {
    if (monacoRef.current) applyMiniLangTheme(monacoRef.current, settings.theme)
  }, [settings.theme])

  const handleBeforeMount: BeforeMount = (monaco) => {
    monacoRef.current = monaco
    applyMiniLangTheme(monaco, settings.theme)
  }

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor
    refreshDecorations()
  }

  return (
    <Editor
      path={file.id}
      language={MINILANG_ID}
      theme={MINILANG_THEME}
      value={file.source}
      onChange={(value) => onChange(value ?? '')}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      loading={<div className="p-4 text-muted">Loading editor…</div>}
      options={{
        fontSize: settings.editorFontSize,
        fontFamily: '"JetBrains Mono Variable", monospace',
        lineHeight: Math.round(settings.editorFontSize * 1.65),
        glyphMargin: true,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        renderLineHighlight: 'none',
        folding: false,
        lineNumbersMinChars: 4,
        padding: { top: 10 },
        overviewRulerLanes: 0,
        hideCursorInOverviewRuler: true,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        tabSize: 4,
        automaticLayout: true,
      }}
    />
  )
}
