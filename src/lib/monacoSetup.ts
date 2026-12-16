import { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'
import { registerMiniLang } from './miniLangLanguage'

// MiniLang only needs the base editor worker; bundling it keeps the app fully offline.
self.MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
}

loader.config({ monaco })
registerMiniLang(monaco)

void document.fonts.ready.then(() => monaco.editor.remeasureFonts())
