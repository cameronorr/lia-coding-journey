import type { Moment } from './request'

export interface Round {
  /** Index into the run's steps, for the moment before the line runs. */
  step: number
  /** Lines that count as right. 0 means the program ends. */
  accept: number[]
  /** False when the next line simply follows on, so there's nothing to call. */
  ask: boolean
}

/** Turns a recorded run into a series of “which line is next?” questions. */
export function roundsFrom(code: string, steps: Moment[]): Round[] {
  const lines = code.split('\n')
  const following = (line: number) => {
    for (let n = line; n < lines.length; n++) if (lines[n].trim()) return n + 1
    return 0
  }
  const rounds: Round[] = []
  let from = 0
  for (let i = 1; i < steps.length; i++) {
    if (steps[i].event === 'return') continue
    const accept = [steps[i].line]
    // On the way out of a function, the waiting line is just as good an answer: it still has to finish.
    for (const passed of steps.slice(from + 1, i)) if (passed.back) accept.push(passed.back)
    const current = steps[from]
    rounds.push({
      step: from,
      accept,
      ask: current.fork === true || accept.length > 1 || steps[i].line !== following(current.line),
    })
    from = i
  }
  return rounds
}
