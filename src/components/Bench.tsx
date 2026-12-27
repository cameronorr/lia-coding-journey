import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Checks, PitchRows } from '../content/types'
import { runPython, usePythonStatus, wakePython } from '../lib/python'
import { request, type RunResult } from '../lib/request'
import { cheer } from '../lib/cheer'
import { Inline } from '../lib/text'
import { EagleEye } from './EagleEye'
import { Editor } from './Editor'
import { Huddle } from './Huddle'
import { Pitch } from './Pitch'
import type { Teammate } from './sprites'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  /** Who gives the feedback. */
  who?: Teammate
  code: string
  onCode: (code: string) => void
  /** Left out in free play, where nothing is being checked. */
  exercise?: Checks & { matches?: PitchRows[]; starter: string; solution: string; hints: string[]; after?: string }
  inputs?: string[]
  onSolved?: () => void
  children?: ReactNode
  extra?: ReactNode
}

/** Write code, play it, see what happened. Every exercise and free play use this. */
export function Bench({ who = 'mochi', code, onCode, exercise, inputs, onSolved, children, extra }: Props) {
  const status = usePythonStatus()
  const [result, setResult] = useState<RunResult | null>(null)
  const [ranCode, setRanCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [match, setMatch] = useState(0)
  const [upto, setUpto] = useState(0)
  const [live, setLive] = useState(false)
  const [eye, setEye] = useState<number | null>(null)
  const [hints, setHints] = useState(0)
  const ticket = useRef(0)

  useEffect(wakePython, [])

  const matches = exercise?.matches
  const run = result?.runs[match]
  const stale = result !== null && ranCode !== code

  // After Play, act out each match in turn. Stop at the first one that goes wrong.
  useEffect(() => {
    if (!live || !run || !result) return
    const wait = setTimeout(
      () => {
        if (upto < run.events.length) setUpto(upto + 1)
        else if (run.ok && match < result.runs.length - 1) {
          setMatch(match + 1)
          setUpto(0)
        } else setLive(false)
      },
      upto < run.events.length ? (upto === 0 ? 250 : 380) : 800,
    )
    return () => clearTimeout(wait)
  }, [live, run, result, upto, match])

  const play = async () => {
    const mine = ++ticket.current
    setBusy(true)
    setEye(null)
    const next = await runPython(exercise ? request(exercise, code) : { code, inputs })
    if (mine !== ticket.current) return
    setBusy(false)
    setRanCode(code)
    setResult(next)
    const acting = matches !== undefined && !calm()
    const firstBad = Math.max(0, next.runs.findIndex((r) => !r.ok))
    setMatch(acting ? 0 : firstBad)
    setUpto(acting ? 0 : (next.runs[firstBad]?.events.length ?? 0))
    setLive(acting)
    if (next.ok) onSolved?.()
    if (exercise) setTimeout(() => cheer(next.ok ? 'win' : 'miss'), acting ? 1200 : 0)
  }

  const showMatch = (to: number) => {
    setLive(false)
    setMatch(to)
    setUpto(result?.runs[to]?.events.length ?? 0)
    if (eye !== null) setEye(result?.runs[to]?.steps.length ? 0 : null)
  }

  const moveEye = useCallback((to: number) => setEye(to), [])
  const canSee = run !== undefined && run.steps.length > 0 && !stale && !busy
  const settled = result !== null && !live && !busy && !stale
  const eyeUpto = eye !== null && run ? (eye === run.steps.length - 1 ? run.events.length : run.steps[eye].ev) : upto
  const solved = settled && result.ok && exercise !== undefined

  return (
    <div className={`bench${matches ? ' with-pitch' : ''}`}>
      <div className="bench-brief">
        {children}
        {matches && (
          <figure className="match">
            {matches.length > 1 && (
              <div className="tabs" role="group" aria-label="Matches">
                {matches.map((_, i) => {
                  const known = result && !stale && (!live || i < match) ? result.runs[i] : undefined
                  return (
                    <button key={i} type="button" aria-pressed={i === match} onClick={() => showMatch(i)}>
                      Match {i + 1}
                      {known?.ok && <Tick label="won" />}
                      {known && !known.ok && <span className="cross">not yet</span>}
                    </button>
                  )
                })}
              </div>
            )}
            <Pitch key={match} rows={matches[match]} events={stale ? [] : (run?.events ?? [])} upto={eyeUpto} />
          </figure>
        )}
        {settled && eye === null && matches && feedback()}
      </div>

      <div className="bench-work">
        {eye !== null && run && canSee ? (
          <EagleEye code={ranCode} run={run} at={eye} onMove={moveEye} onClose={() => setEye(null)} />
        ) : (
          <>
            <Editor value={code} onChange={onCode} onPlay={play} stoppedAt={settled ? run?.error?.line : null} />
            <div className="controls">
              <button type="button" className="main" onClick={play} disabled={busy}>
                {busy ? (status === 'ready' ? 'Playing…' : 'Waking Python…') : 'Play'}
              </button>
              <button type="button" className="see" onClick={() => (setLive(false), setEye(0))} disabled={!canSee}>
                <EyeIcon /> Eagle Eye
              </button>
              {exercise && (
                <button
                  type="button"
                  className="quiet"
                  onClick={() => {
                    onCode(exercise.starter)
                    setResult(null)
                    setUpto(0)
                    setLive(false)
                  }}
                >
                  Start over
                </button>
              )}
            </div>
            {busy && status !== 'ready' && (
              <p className="note">Python is on its way. The first time, that’s about 6 MB. After that it’s usually quick.</p>
            )}
            {extra}
            {!matches && settled && feedback()}
            {matches && settled && run?.out && (
              <div className="said light">
                <h4>Printed</h4>
                <pre>{run.out}</pre>
              </div>
            )}
          </>
        )}
        {exercise && !solved && eye === null && (
          <div className="hints">
            {exercise.hints.slice(0, hints).map((hint, i) => (
              <p key={i}>
                <Inline text={hint} />
              </p>
            ))}
            {hints < exercise.hints.length ? (
              <button type="button" className="quiet" onClick={() => (setHints(hints + 1), cheer('hint'))}>
                {hints === 0 ? 'Give me a hint' : 'Another hint'}
              </button>
            ) : (
              <button type="button" className="quiet" onClick={() => onCode(exercise.solution)}>
                Show me one way to do it
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )

  function feedback() {
    if (!result || !run) return null
    const caught = result.ok && run.error
    return (
      <div className="feedback">
        {run.out && !matches && (
          <div className="said light">
            <h4>Printed</h4>
            <pre>{run.out}</pre>
          </div>
        )}
        {run.error && !caught && (
          <Huddle who={who} good={false}>
            <div className="trouble">
              <p>
                {run.error.line && !matches && <strong>Line {run.error.line}. </strong>}
                <Inline text={run.error.say} />
              </p>
              {run.error.raw && <pre>{run.error.raw}</pre>}
            </div>
          </Huddle>
        )}
        {!run.error && !result.ok && result.feedback && (
          <Huddle who={who} good={false}>
            <div className="trouble">
              <p className="lines">
                <Inline text={result.feedback} />
              </p>
            </div>
          </Huddle>
        )}
        {solved && (
          <Huddle who={who} good>
            <div className="win">
              <h3>{matches ? 'Goal!' : caught ? 'Caught it!' : 'That’s it!'}</h3>
              {exercise?.after && (
                <p>
                  <Inline text={exercise.after} />
                </p>
              )}
            </div>
          </Huddle>
        )}
        {!run.out && !run.error && !matches && !solved && !result.feedback && <p className="note">It ran, but it didn’t print anything.</p>}
      </div>
    )
  }
}

export const EyeIcon = () => (
  <svg viewBox="0 0 13 9" width="26" height="18" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#1d0f26" d="M4 0h5v1H4zM2 1h2v1H2zM9 1h2v1H9zM1 2h1v2H1zM11 2h1v2h-1zM0 4h1v1H0zM12 4h1v1h-1zM1 5h1v2H1zM11 5h1v2h-1zM2 7h2v1H2zM9 7h2v1H9zM4 8h5v1H4z" />
    <path fill="#fffafd" d="M4 1h5v1h2v5H9v1H4V7H2V2h2z" />
    <path fill="#ff3d9a" d="M5 2h3v1h1v3H8v1H5V6H4V3h1z" />
    <path fill="#1d0f26" d="M6 3h1v3H6z" />
  </svg>
)

/** A pixel heart, for anything finished. */
export const Tick = ({ label }: { label: string }) => (
  <svg className="tick" viewBox="0 0 9 8" width="22" height="20" shapeRendering="crispEdges" role="img" aria-label={label}>
    <path fill="#1d0f26" d="M1 0h2v1h1v1h1V1h1V0h2v1h1v3H8v1H7v1H6v1H5v1H4V7H3V6H2V5H1V4H0V1h1z" />
    <path fill="#ff3d9a" d="M1 1h2v1h1v1h1V2h1V1h2v3H7v1H6v1H5v1H4V6H3V5H2V4H1z" />
    <path fill="#fffafd" d="M2 2h1v1H2z" />
  </svg>
)
