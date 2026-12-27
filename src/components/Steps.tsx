import { useMemo, useState } from 'react'
import type { ArrangeStep, ChoiceStep, ScoutStep, SortStep, TalkStep } from '../content/types'
import { cheer } from '../lib/cheer'
import { runPython } from '../lib/python'
import { request } from '../lib/request'
import { blankNote, putNote, type Note } from '../lib/store'
import { Inline, Prose } from '../lib/text'
import { CodeBlock } from './CodeView'
import { Tick } from './Bench'
import { Critter, nameOf } from './Critter'
import { Huddle } from './Huddle'
import type { Teammate } from './sprites'
import { EagleEyeButton } from './Watch'

/** The same shuffle every time for the same words, so nothing jumps about on a reload. */
export function shuffled<T>(items: T[], key: (item: T) => string): T[] {
  const weight = (text: string) => [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7)
  const mixed = [...items].sort((a, b) => weight(key(a)) - weight(key(b)))
  return mixed.every((item, i) => item === items[i]) ? [...mixed.slice(1), mixed[0]] : mixed
}

export function Talk({ step }: { step: TalkStep }) {
  return (
    <div className="talk">
      <figure>
        <Critter who={step.who} size={200} />
        <figcaption>{nameOf(step.who)}</figcaption>
      </figure>
      <div>
        <h2 tabIndex={-1}>{step.title}</h2>
        <Prose text={step.body} />
        {step.code && <CodeBlock code={step.code} />}
      </div>
    </div>
  )
}

export function Choice({ step, who, onSolved }: { step: ChoiceStep; who: Teammate; onSolved: () => void }) {
  const [picked, setPicked] = useState<number[]>([])
  const options = useMemo(() => shuffled(step.options, (o) => o.text), [step])
  const won = picked.some((i) => options[i].right)
  return (
    <div className="narrow">
      <h2 tabIndex={-1}>{step.title}</h2>
      {step.body && <Prose text={step.body} />}
      {step.code && <CodeBlock code={step.code} />}
      <ul className="options">
        {options.map((option, i) => {
          const open = picked.includes(i)
          return (
            <li key={option.text} className={open ? (option.right ? 'right' : 'wrong') : ''}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                  if (open) return
                  setPicked([...picked, i])
                  if (option.right) onSolved()
                  cheer(option.right ? 'win' : 'oops')
                }}
              >
                <span className={step.printed ? 'printed' : ''}>{option.text}</span>
                {open && option.right && <Tick label="Right" />}
              </button>
              {open &&
                (i === picked.at(-1) ? (
                  <Huddle who={who} good={option.right === true}>
                    <p className="told">
                      <Inline text={option.why} />
                    </p>
                  </Huddle>
                ) : (
                  <p className="why">
                    <Inline text={option.why} />
                  </p>
                ))}
            </li>
          )
        })}
      </ul>
      {won && step.code && <EagleEyeButton code={step.code} />}
    </div>
  )
}

export function Sort({ step, onSolved }: { step: SortStep; onSolved: () => void }) {
  const items = useMemo(() => shuffled(step.items, (i) => i.text), [step])
  const [placed, setPlaced] = useState<Record<string, number>>({})
  const [missed, setMissed] = useState<Record<string, number[]>>({})
  const done = Object.keys(placed).length

  const place = (text: string, right: number, bucket: number) => {
    if (bucket !== right) {
      cheer('oops')
      return setMissed({ ...missed, [text]: [...(missed[text] ?? []), bucket] })
    }
    const next = { ...placed, [text]: bucket }
    setPlaced(next)
    if (Object.keys(next).length < items.length) return
    onSolved()
    cheer('win')
  }

  return (
    <div className="narrow wide">
      <h2 tabIndex={-1}>{step.title}</h2>
      {step.body && <Prose text={step.body} />}
      <ul className="sorting">
        {items.map((item) => {
          const settled = item.text in placed
          return (
            <li key={item.text} className={settled ? 'right' : ''}>
              <p>
                <Inline text={item.text} />
              </p>
              {settled ? (
                <p className="why" role="status">
                  <strong>{step.buckets[item.bucket]}.</strong> <Inline text={item.why} />
                </p>
              ) : (
                <div className="buckets" role="group" aria-label={item.text}>
                  {step.buckets.map((bucket, i) => (
                    <button key={bucket} type="button" disabled={missed[item.text]?.includes(i)} onClick={() => place(item.text, item.bucket, i)}>
                      {bucket}
                    </button>
                  ))}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="note" role="status">
        {done === items.length ? 'All sorted.' : `${done} of ${items.length} sorted`}
      </p>
    </div>
  )
}

export function Arrange({ step, who, onSolved }: { step: ArrangeStep; who: Teammate; onSolved: () => void }) {
  const start = useMemo(() => shuffled(step.lines, (l) => l.trim()), [step])
  const [order, setOrder] = useState(start)
  const [say, setSay] = useState<{ ok: boolean; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return
    const next = [...order]
    next.splice(to, 0, ...next.splice(from, 1))
    setOrder(next)
    setSay(null)
  }

  const check = async () => {
    if (step.plain) {
      const firstWrong = order.findIndex((line, i) => line !== step.lines[i])
      cheer(firstWrong < 0 ? 'win' : 'oops')
      if (firstWrong < 0) return onSolved(), setSay({ ok: true, text: step.after ?? '' })
      return setSay({ ok: false, text: `Look at “${order[firstWrong]}”. Is everything it needs already done by then?` })
    }
    setBusy(true)
    const result = await runPython(request(step, order.join('\n')))
    setBusy(false)
    if (result.ok) onSolved()
    cheer(result.ok ? 'win' : 'miss')
    setSay({
      ok: result.ok,
      text: result.ok ? (step.after ?? '') : (result.runs[0].error?.say ?? result.feedback ?? 'Not quite. Read it top to bottom, as if you were Python.'),
    })
  }

  return (
    <div className="narrow">
      <h2 tabIndex={-1}>{step.title}</h2>
      <Prose text={step.body} />
      <ol className={step.plain ? 'arrange plain' : 'arrange'}>
        {order.map((line, i) => (
          <li key={line}>
            <span className="line">{line}</span>
            <span className="moves">
              <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={`Move up: ${line.trim()}`}>
                <Arrow />
              </button>
              <button type="button" onClick={() => move(i, i + 1)} disabled={i === order.length - 1} aria-label={`Move down: ${line.trim()}`}>
                <Arrow down />
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="controls">
        <button type="button" className="main" onClick={check} disabled={busy}>
          {busy ? 'Checking…' : 'Check the order'}
        </button>
      </div>
      {say && (
        <Huddle who={who} good={say.ok}>
          <div className={say.ok ? 'win' : 'trouble'}>
            {say.ok && <h3>That’s the one!</h3>}
            <p>
              <Inline text={say.text} />
            </p>
          </div>
        </Huddle>
      )}
    </div>
  )
}

const Arrow = ({ down }: { down?: boolean }) => (
  <svg viewBox="0 0 7 4" width="21" height="12" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d={down ? 'M0 0h7v1H0zM1 1h5v1H1zM2 2h3v1H2zM3 3h1v1H3z' : 'M3 0h1v1H3zM2 1h3v1H2zM1 2h5v1H1zM0 3h7v1H0z'} />
  </svg>
)

export function Scout({ step, onSolved }: { step: ScoutStep; onSolved: () => void }) {
  const [note, setNote] = useState<Note>(blankNote)
  const [kept, setKept] = useState(false)
  const field = (key: 'title' | 'goesIn' | 'rule' | 'comesOut', label: string, hint: string) => (
    <label htmlFor={`scout-${key}`}>
      {label}
      <input id={`scout-${key}`} value={note[key]} placeholder={hint} onChange={(e) => (setKept(false), setNote({ ...note, [key]: e.target.value }))} />
    </label>
  )
  return (
    <div className="talk">
      <figure>
        <Critter who="pip" size={200} />
        <figcaption>Pip</figcaption>
      </figure>
      <form
        className="fields"
        onSubmit={(event) => {
          event.preventDefault()
          putNote(note)
          setKept(true)
          onSolved()
          cheer('win')
        }}
      >
        <h2 tabIndex={-1}>{step.title}</h2>
        <Prose text={step.body} />
        {field('title', 'What is it?', 'Working out what to wear')}
        {field('goesIn', 'What goes in?', 'The weather, what’s clean, where I’m going')}
        {field('rule', 'What’s the rule?', 'Warm enough, and not the same as yesterday')}
        {field('comesOut', 'What comes out?', 'One outfit')}
        <div className="controls">
          <button type="submit" className="main" disabled={!note.title.trim()}>
            {kept ? 'Saved' : 'Put it in my notebook'}
          </button>
        </div>
        {kept && (
          <p className="note" role="status">
            It’s in your notebook. You can add to it whenever you like.
          </p>
        )}
      </form>
    </div>
  )
}
