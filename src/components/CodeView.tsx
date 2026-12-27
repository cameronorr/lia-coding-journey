import { pythonLanguage } from '@codemirror/lang-python'
import { classHighlighter, highlightCode } from '@lezer/highlight'
import { useMemo, type ReactNode } from 'react'

function paint(code: string): ReactNode[][] {
  const lines: ReactNode[][] = [[]]
  highlightCode(
    code,
    pythonLanguage.parser.parse(code),
    classHighlighter,
    (text, classes) => {
      const line = lines[lines.length - 1]
      line.push(
        <span key={line.length} className={classes}>
          {text}
        </span>,
      )
    },
    () => lines.push([]),
  )
  return lines
}

interface Props {
  code: string
  /** The line about to run, counting from 1. */
  now?: number
  /** Makes each line a button. */
  onPick?: (line: number) => void
  missed?: number[]
}

export function CodeView({ code, now, onPick, missed = [] }: Props) {
  const lines = useMemo(() => paint(code.trimEnd()), [code])
  return (
    <ol className="codeview">
      {lines.map((parts, i) => {
        const line = i + 1
        const body = (
          <>
            <span className="gutter" aria-hidden="true">
              {line}
            </span>
            <span className="src">{parts.length ? parts : ' '}</span>
          </>
        )
        const state = `${line === now ? 'now' : ''} ${missed.includes(line) ? 'missed' : ''}`
        return (
          <li key={i} className={state} aria-current={line === now ? 'step' : undefined}>
            {onPick && parts.length > 0 ? (
              <button type="button" onClick={() => onPick(line)}>
                {body}
              </button>
            ) : (
              <div>{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export const CodeBlock = ({ code }: { code: string }) => (
  <pre className="codeblock" tabIndex={0}>
    <code>
      {paint(code).map((line, i) => (
        <span key={i}>
          {line}
          {'\n'}
        </span>
      ))}
    </code>
  </pre>
)
