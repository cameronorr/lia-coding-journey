import type { Checks, PitchRows } from '../content/types'

/** What the Python runtime is asked to do. */
export interface RunRequest extends Checks {
  code: string
  inputs?: string[]
  matches?: PitchRows[]
}

export interface Shown {
  t: 'none' | 'bool' | 'num' | 'str' | 'player' | 'list' | 'tuple' | 'set' | 'dict' | 'func' | 'obj'
  v: string
  items?: (Shown | [Shown, Shown])[]
  more?: number
}

export interface Moment {
  event: 'line' | 'return' | 'end'
  line: number
  /** How much had been printed, and how many pitch events had happened, by this moment. */
  out: number
  ev: number
  frame: number
  frames: { name: string; vars: [string, Shown][] }[]
  say: string
  /** The line decides where to go next. */
  fork?: boolean
  /** For a return: the value, and the line that was waiting for it. */
  value?: Shown
  back?: number | null
}

export interface PitchEvent {
  t: 'run' | 'pass' | 'goal' | 'cut' | 'bump'
  who: string
  x?: number
  y?: number
}

export interface CodeError {
  kind: string
  line: number | null
  raw: string
  say: string
}

export interface Run {
  steps: Moment[]
  out: string
  error: CodeError | null
  events: PitchEvent[]
  ok: boolean
  cut?: boolean
}

export interface RunResult {
  runs: Run[]
  ok: boolean
  feedback: string | null
}

type Exercise = Checks & { matches?: PitchRows[]; then?: string }

export const request = (step: Exercise, code: string): RunRequest => ({
  code: step.then ? `${code}\n\n${step.then}` : code,
  matches: step.matches,
  out: step.out,
  check: step.check,
  cases: step.cases,
  uses: step.uses,
  shouldCatch: step.shouldCatch,
})
