export type Who = 'pip' | 'mochi' | 'juno' | 'bao' | 'kiwi'

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

/** Ways to decide whether a learner's code is right. All of them must hold. */
export interface Checks {
  /** Exactly what should be printed. */
  out?: string
  /** Python asserts, run after the learner's code with their names in reach (plus `out` and `src`). */
  check?: string
  /** Run the code again with these top-level names changed, and compare what's printed. */
  cases?: { set: Record<string, Json>; out: string }[]
  /** The code is meant to be stopped by one of the learner's own asserts. */
  shouldCatch?: boolean
  /** Constructs the code has to contain, with what to say when they're missing. */
  uses?: Partial<Record<'for' | 'while' | 'if' | 'def' | 'return' | 'assert', string>>
}

export interface TalkStep {
  kind: 'talk'
  who: Who
  title: string
  body: string
  code?: string
}

export interface ChoiceStep {
  kind: 'choice'
  title: string
  body?: string
  code?: string
  /** True when the options are what the code prints; tests hold the right one to that. */
  printed?: boolean
  options: { text: string; right?: boolean; why: string }[]
}

export interface CodeStep extends Checks {
  kind: 'code'
  title: string
  body: string
  starter: string
  solution: string
  hints: string[]
  after?: string
}

/** Five rows of nine squares. M J B K are players, x is a rival, the goal is on the right. */
export type PitchRows = [string, string, string, string, string]

export interface PitchStep extends Pick<Checks, 'uses'> {
  kind: 'pitch'
  title: string
  body: string
  matches: PitchRows[]
  starter: string
  solution: string
  hints: string[]
  after?: string
}

export interface CallStep {
  kind: 'call'
  title: string
  body?: string
  code: string
}

export interface ArrangeStep extends Checks {
  kind: 'arrange'
  title: string
  body: string
  /** In the right order. Shuffled before showing. */
  lines: string[]
  /** Everyday sentences rather than code: only this exact order is right. */
  plain?: boolean
  /** Code that runs after the arranged lines. */
  then?: string
  after?: string
}

export interface SortStep {
  kind: 'sort'
  title: string
  body?: string
  buckets: string[]
  items: { text: string; bucket: number; why: string }[]
}

export interface ScoutStep {
  kind: 'scout'
  title: string
  body: string
}

export type Step =
  | TalkStep
  | ChoiceStep
  | CodeStep
  | PitchStep
  | CallStep
  | ArrangeStep
  | SortStep
  | ScoutStep

export interface Lesson {
  id: string
  title: string
  gist: string
  /** Playbook entries this lesson introduces. */
  learns: string[]
  steps: Step[]
}

export interface Chapter {
  id: string
  title: string
  promise: string
  who: Who
  lessons: Lesson[]
}
