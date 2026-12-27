import { useEffect, useState, type KeyboardEvent } from 'react'
import type { Run } from '../lib/request'
import { Inline } from '../lib/text'
import { CodeView } from './CodeView'
import { Field } from './Field'

interface Props {
  code: string
  run: Run
  at: number
  onMove: (step: number) => void
  onClose: () => void
  closeLabel?: string
}

/** Step through a finished run, forwards or backwards, seeing every value at every moment. */
export function EagleEye({ code, run, at, onMove, onClose, closeLabel = 'Back to editing' }: Props) {
  const [playing, setPlaying] = useState(false)
  const last = run.steps.length - 1
  const moment = run.steps[at]
  const stopped = at === last && run.error

  useEffect(() => {
    if (!playing) return
    if (at >= last) return setPlaying(false)
    const timer = setTimeout(() => onMove(at + 1), 1100)
    return () => clearTimeout(timer)
  }, [playing, at, last, onMove])

  const go = (to: number) => {
    setPlaying(false)
    onMove(Math.max(0, Math.min(last, to)))
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.target as HTMLElement).tagName === 'INPUT') return
    if (event.key === 'ArrowRight') go(at + 1)
    if (event.key === 'ArrowLeft') go(at - 1)
  }

  const printed = run.out.slice(0, stopped ? undefined : moment.out)
  return (
    <section className="eye" aria-label="Eagle Eye" onKeyDown={onKeyDown}>
      <header>
        <h3>Eagle Eye</h3>
        <button type="button" className="quiet" onClick={onClose}>
          {closeLabel}
        </button>
      </header>
      <div className="eye-code">
        <CodeView code={code} now={moment.line} />
      </div>
      <p className={stopped ? 'say stopped' : 'say'} aria-live="polite">
        {stopped ? <Inline text={run.error!.say} /> : <Inline text={moment.say} />}
      </p>
      <div className="controls">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>
          Back
        </button>
        <button type="button" onClick={() => (at >= last ? (onMove(0), setPlaying(true)) : setPlaying(!playing))}>
          {playing ? 'Pause' : at >= last ? 'Replay' : 'Play on'}
        </button>
        <button type="button" className="next" onClick={() => go(at + 1)} disabled={at >= last}>
          Next line
        </button>
        <label>
          <span>
            Moment {at + 1} of {last + 1}
          </span>
          <input id="eye-moment" type="range" min={0} max={last} value={at} onChange={(e) => go(Number(e.target.value))} />
        </label>
      </div>
      <Field moment={moment} before={run.steps[at - 1]} />
      {printed && (
        <div className="said">
          <h4>Printed so far</h4>
          <pre>{printed}</pre>
        </div>
      )}
      {run.cut && at === last && <p className="none">There’s more, but this replay keeps the first {last + 1} moments.</p>}
    </section>
  )
}
