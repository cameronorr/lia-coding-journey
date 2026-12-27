import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { python } from '@codemirror/lang-python'
import { bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { EditorState, StateEffect, StateField } from '@codemirror/state'
import { Decoration, EditorView, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view'
import { classHighlighter } from '@lezer/highlight'
import { useEffect, useRef } from 'react'

const setError = StateEffect.define<number | null>()

/** Marks the line Python stopped on, until the next edit. */
const errorLine = StateField.define({
  create: () => Decoration.none,
  update(marks, tr) {
    for (const effect of tr.effects) {
      if (!effect.is(setError)) continue
      const line = effect.value
      if (!line || line > tr.state.doc.lines) return Decoration.none
      return Decoration.set([Decoration.line({ class: 'cm-stopped' }).range(tr.state.doc.line(line).from)])
    }
    return tr.docChanged ? Decoration.none : marks
  },
  provide: (field) => EditorView.decorations.from(field),
})

interface Props {
  value: string
  onChange: (code: string) => void
  onPlay: () => void
  stoppedAt?: number | null
}

export function Editor({ value, onChange, onPlay, stoppedAt }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView>(null)
  const live = useRef({ onChange, onPlay })
  live.current = { onChange, onPlay }

  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          keymap.of([
            { key: 'Mod-Enter', run: () => (live.current.onPlay(), true) },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          history(),
          lineNumbers(),
          highlightActiveLine(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          indentUnit.of('    '),
          python(),
          syntaxHighlighting(classHighlighter),
          errorLine,
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': 'Your code. To leave the editor with the keyboard, press Escape and then Tab.',
            autocapitalize: 'off',
            autocorrect: 'off',
            spellcheck: 'false',
          }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) live.current.onChange(u.state.doc.toString())
          }),
        ],
      }),
    })
    view.current = editor
    return () => editor.destroy()
  }, [])

  // Code can also arrive from outside: Reset, a loaded play, the solution.
  useEffect(() => {
    const editor = view.current
    if (editor && editor.state.doc.toString() !== value)
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } })
  }, [value])

  useEffect(() => {
    view.current?.dispatch({ effects: setError.of(stoppedAt ?? null) })
  }, [stoppedAt])

  return <div className="editor" ref={host} />
}
