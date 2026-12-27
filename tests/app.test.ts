import { readFileSync } from 'node:fs'
import { beforeAll, expect, it } from 'vitest'
import { loadPyodide } from 'pyodide'
import { lessons } from '../src/content'
import { drills } from '../src/content/drills'
import { briefFrom, patterns, starterFrom } from '../src/lib/brief'
import { stepId } from '../src/lib/ids'
import type { RunResult } from '../src/lib/request'
import { roundsFrom } from '../src/lib/rounds'
import { blankNote, type Pattern } from '../src/lib/store'

let run: (req: object) => RunResult

beforeAll(async () => {
  const py = await loadPyodide()
  py.FS.writeFile('runtime.py', readFileSync('src/python/runtime.py', 'utf8'))
  const runtime = py.pyimport('runtime')
  run = (req) => JSON.parse(runtime.run_json(JSON.stringify(req)))
}, 60_000)

it('gives every step its own place to save progress', () => {
  const ids = lessons.flatMap((lesson) => lesson.steps.map((step) => stepId(lesson, step)))
  expect(new Set(ids).size).toBe(ids.length)
})

const programs = [
  ...drills,
  ...lessons.flatMap((l) => l.steps.flatMap((s) => (s.kind === 'call' ? [{ title: l.title, code: s.code }] : []))),
]
it.each(programs)('Call the play has something to call in: $title', ({ code }) => {
  const steps = run({ code }).runs[0].steps
  const rounds = roundsFrom(code, steps)
  const lines = code.split('\n').length
  expect(rounds.some((r) => r.ask)).toBe(true)
  for (const round of rounds) for (const line of round.accept) expect(line).toBeLessThanOrEqual(lines)
  expect(rounds.at(-1)!.accept).toContain(0)
})

it('accepts going back to the waiting line when a function ends', () => {
  const code = 'def two():\n    return 2\n\nx = two()\nprint(x)'
  const rounds = roundsFrom(code, run({ code }).runs[0].steps)
  expect(rounds.map((r) => r.accept)).toEqual([[4], [2], [5, 4], [0]])
})

it.each(Object.keys(patterns) as Pattern[])('a problem becomes a program that runs: %s', (pattern) => {
  const note = { ...blankNote(), title: 'Two\nlines', goesIn: 'a "quoted" thing', pattern }
  const result = run({ code: starterFrom(note) })
  expect(result.ok, result.runs[0].error?.raw).toBe(true)
  expect(result.runs[0].out).toBeTruthy()
})

it('a brief says what is still undecided', () => {
  const brief = briefFrom({ ...blankNote(), title: 'Bins', rule: 'Every Tuesday' })
  expect(brief).toContain('The rule:\nEvery Tuesday')
  expect(brief).toContain('what goes in')
})

it('stops runaway loops and says so kindly', () => {
  const { runs } = run({ code: 'n = 1\nwhile n > 0:\n    n = n + 1' })
  expect(runs[0].error?.say).toContain('never stopped')
  expect(runs[0].cut).toBe(true)
})

it('explains the mistakes beginners make most', () => {
  const said = (code: string) => run({ code }).runs[0].error?.say ?? ''
  expect(said('total = 1\nprint(totl)')).toContain('Did you mean `total`')
  expect(said('if True\n    print(1)')).toContain('colon')
  expect(said('print("a" + 1)')).toContain('different kinds')
  expect(said('for x in [1]:\nprint(x)')).toContain('pushed in')
  expect(said('x = 1\nif x = 1:\n    pass')).toContain('==')
})
