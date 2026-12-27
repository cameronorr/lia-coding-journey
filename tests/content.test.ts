import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { loadPyodide } from 'pyodide'
import { chapters, lessons } from '../src/content'
import { drills } from '../src/content/drills'
import { entryById, playbook } from '../src/content/playbook'
import { request } from '../src/lib/request'
import type { RunResult } from '../src/lib/request'

let run: (req: object) => RunResult

beforeAll(async () => {
  const py = await loadPyodide()
  py.FS.writeFile('runtime.py', readFileSync('src/python/runtime.py', 'utf8'))
  const runtime = py.pyimport('runtime')
  run = (req) => JSON.parse(runtime.run_json(JSON.stringify(req)))
}, 60_000)

const say = (result: RunResult) => result.feedback ?? result.runs.map((r) => r.error?.raw || r.error?.say).join(' | ')

it('has unique ids and known playbook entries', () => {
  expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
  expect(entryById.size).toBe(playbook.length)
  const taught = lessons.flatMap((l) => l.learns)
  expect(taught.filter((id) => !entryById.has(id))).toEqual([])
  expect(playbook.filter((e) => !taught.includes(e.id)).map((e) => e.id)).toEqual([])
})

for (const lesson of chapters.flatMap((c) => c.lessons)) {
  describe(lesson.id, () => {
    lesson.steps.forEach((step) => {
      if (step.kind === 'code' || step.kind === 'pitch') {
        it(`${step.title}: the solution passes and the starter doesn't`, () => {
          const solved = run(request(step, step.solution))
          expect(solved.ok, say(solved)).toBe(true)
          const untouched = run(request(step, step.starter))
          expect(untouched.ok, 'the starter already passes').toBe(false)
          expect(say(untouched)).toBeTruthy()
        })
      }
      if (step.kind === 'choice') {
        it(`${step.title}: one right answer`, () => {
          const right = step.options.filter((o) => o.right)
          expect(right).toHaveLength(1)
          if (step.printed) {
            const result = run({ code: step.code })
            expect(result.runs[0].out.trim()).toBe(right[0].text)
          }
        })
      }
      if (step.kind === 'arrange' && !step.plain) {
        it(`${step.title}: the right order runs`, () => {
          const result = run(request(step, step.lines.join('\n')))
          expect(result.ok, say(result)).toBe(true)
        })
      }
      if (step.kind === 'sort') {
        it(`${step.title}: every bucket is used`, () => {
          expect(new Set(step.items.map((i) => i.bucket)).size).toBe(step.buckets.length)
        })
      }
      if (step.kind === 'call') {
        it(`${step.title}: runs to the end`, () => {
          expect(run({ code: step.code }).runs[0].steps.at(-1)?.event).toBe('end')
        })
      }
    })
  })
}

it.each(drills)('drill: $title', ({ code }) => {
  expect(run({ code }).runs[0].steps.at(-1)?.event).toBe('end')
})
