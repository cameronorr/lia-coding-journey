import { useEffect, useMemo, useState } from 'react'
import { cheer } from '../lib/cheer'
import { runPython } from '../lib/python'
import type { Moment } from '../lib/request'
import { roundsFrom } from '../lib/rounds'
import { update } from '../lib/store'
import { Inline } from '../lib/text'
import { CodeView } from './CodeView'
import { Critter } from './Critter'
import { You } from './Huddle'
import { Field } from './Field'

/** The learner taps the line they think runs next. The app runs the obvious ones and stops at the interesting ones. */
export function CallThePlay({ code, onDone }: { code: string; onDone?: () => void }) {
  const [steps, setSteps] = useState<Moment[] | null>(null)
  const [printed, setPrinted] = useState('')
  const [problem, setProblem] = useState('')
  const [round, setRound] = useState(0)
  const [missed, setMissed] = useState<number[]>([])
  const [answered, setAnswered] = useState<{ line: number; first: boolean } | null>(null)
  const [streak, setStreak] = useState(0)
  const [score, setScore] = useState({ right: 0, asked: 0 })

  useEffect(() => {
    let gone = false
    runPython({ code }).then((result) => {
      if (gone) return
      if (result.runs[0].steps.length) setSteps(result.runs[0].steps)
      setPrinted(result.runs[0].out)
      if (!result.ok) setProblem(result.runs[0].error?.say ?? 'That one didn’t run.')
    })
    return () => void (gone = true)
  }, [code])

  const rounds = useMemo(() => (steps ? roundsFrom(code, steps) : []), [steps, code])
  const now = rounds[round]
  const over = steps !== null && !now

  useEffect(() => {
    if (!now || (now.ask && !answered)) return
    const timer = setTimeout(
      () => {
        setRound(round + 1)
        setAnswered(null)
        setMissed([])
      },
      now.ask ? 1900 : 750,
    )
    return () => clearTimeout(timer)
  }, [now, answered, round])

  useEffect(() => {
    if (!over) return
    onDone?.()
    cheer('win')
  }, [over])

  if (problem && !steps) return <p className="trouble">{problem}</p>
  if (!steps) return <p className="note">Waking Python up…</p>

  const moment = steps[now ? now.step : steps.length - 1]

  const pick = (line: number) => {
    if (!now?.ask || answered) return
    if (now.accept.includes(line)) {
      const first = missed.length === 0
      const run = first ? streak + 1 : 0
      setStreak(run)
      setAnswered({ line, first })
      setScore({ right: score.right + (first ? 1 : 0), asked: score.asked + 1 })
      update((s) => ({
        calls: { right: s.calls.right + (first ? 1 : 0), asked: s.calls.asked + 1, best: Math.max(s.calls.best, run) },
      }))
    } else if (!missed.includes(line)) {
      setMissed([...missed, line])
      cheer('oops')
    }
  }

  return (
    <div className="eye call">
      <header>
        <h3>{over ? 'Final whistle' : 'Which line runs next?'}</h3>
        {streak > 1 && <span className="streak">{streak} in a row</span>}
      </header>
      <div className="eye-code">
        <CodeView code={code} now={over ? undefined : moment.line} onPick={now?.ask && !answered ? pick : undefined} missed={missed} />
        {!over && (
          <button
            type="button"
            className={`the-end ${missed.includes(0) ? 'missed' : ''}`}
            onClick={() => pick(0)}
            disabled={!now?.ask || answered !== null}
          >
            The program ends
          </button>
        )}
      </div>
      <div className="huddle">
        <div>
          <Critter who="pip" mood={over ? 'happy' : 'focus'} size={64} />
          <p className="say" role="status">
            {over ? (
              `You called ${score.right} of ${score.asked} first time.`
            ) : answered ? (
              <>
                <strong>{answered.first ? 'Yes! ' : 'There it is. '}</strong>
                <Inline text={moment.say} />
              </>
            ) : missed.length > 1 ? (
              <>
                <strong>Here’s a nudge. </strong>
                <Inline text={moment.say} />
              </>
            ) : missed.length === 1 ? (
              'Not that one. Look at the values below. What would this line do with them?'
            ) : now?.ask ? (
              'The bright line is about to run. Tap the one that comes after it.'
            ) : (
              'This one just runs…'
            )}
          </p>
          <You
            key={`${round}-${missed.length}-${answered !== null}`}
            hearing={over || answered ? 'win' : missed.length ? 'oops' : undefined}
            size={64}
          />
        </div>
      </div>
      <Field moment={moment} before={now ? undefined : moment} />
      {(over ? printed : printed.slice(0, moment.out)) && (
        <div className="said">
          <h4>Printed so far</h4>
          <pre>{over ? printed : printed.slice(0, moment.out)}</pre>
        </div>
      )}
      {over && (
        <div className="controls">
          <button
            type="button"
            onClick={() => {
              setRound(0)
              setMissed([])
              setAnswered(null)
              setStreak(0)
              setScore({ right: 0, asked: 0 })
            }}
          >
            Go again
          </button>
        </div>
      )}
    </div>
  )
}
