import { useEffect, useRef, useState } from 'react'
import { Bench, calm } from '../components/Bench'
import { CallThePlay } from '../components/CallThePlay'
import { Critter } from '../components/Critter'
import { You } from '../components/Huddle'
import { Buddy, Crowd } from '../components/Fans'
import { fans, type Teammate } from '../components/sprites'
import { Arrange, Choice, Scout, Sort, Talk } from '../components/Steps'
import { chapterOf, lessonAfter } from '../content'
import { entryById } from '../content/playbook'
import type { Lesson as LessonType, Step } from '../content/types'
import type { CheerKind } from '../lib/cheer'
import { stepId } from '../lib/ids'
import { update, useSave } from '../lib/store'
import { Inline, Prose } from '../lib/text'

const OPENERS: Record<Step['kind'], CheerKind> = {
  talk: 'read',
  scout: 'read',
  choice: 'think',
  sort: 'think',
  arrange: 'think',
  call: 'call',
  code: 'try',
  pitch: 'try',
}

export function Lesson({ lesson }: { lesson: LessonType }) {
  const save = useSave()
  const chapter = chapterOf(lesson.id)
  const count = lesson.steps.length
  const [at, setAt] = useState(() => (save.done[lesson.id] ? 0 : Math.min(save.at[lesson.id] ?? 0, count - 1)))
  const stage = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    update(() => ({ last: lesson.id }))
  }, [lesson])

  useEffect(() => {
    if (!moved.current) return
    window.scrollTo({ top: 0 })
    stage.current?.querySelector('h2')?.focus({ preventScroll: true })
  }, [at])

  const go = (to: number) => {
    moved.current = true
    setAt(to)
    if (to < count) update((s) => ({ at: { ...s.at, [lesson.id]: to } }))
    else update((s) => ({ done: { ...s.done, [lesson.id]: true }, at: { ...s.at, [lesson.id]: 0 } }))
  }

  if (at >= count) return <FullTime lesson={lesson} onReplay={() => go(0)} />

  const step = lesson.steps[at]
  const id = stepId(lesson, step)
  const solved = step.kind === 'talk' || id in save.solved
  const onSolved = () => update((s) => ({ solved: { ...s.solved, [id]: true } }))

  return (
    <main className="lesson">
      <header className="lesson-top">
        <p>
          {chapter.title}
          <span aria-hidden="true"> / </span>
          <strong>{lesson.title}</strong>
        </p>
        <ol className="track" aria-label="Steps in this lesson">
          {lesson.steps.map((s, i) => (
            <li key={i} className={`${i === at ? 'here' : ''} ${s.kind === 'talk' ? i < at && 'solved' : stepId(lesson, s) in save.solved && 'solved'}`}>
              <button type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}: ${s.title}`} aria-current={i === at ? 'step' : undefined} />
            </li>
          ))}
        </ol>
      </header>
      <div className="stage" ref={stage} key={id}>
        <StepView step={step} id={id} who={chapter.who} code={save.code[id]} onSolved={onSolved} />
      </div>
      <nav className="lesson-nav" aria-label="Lesson">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0}>
          Back
        </button>
        <Buddy key={id} mood={OPENERS[step.kind]} seed={at + lesson.id.length} />
        <button type="button" className={solved ? 'main' : 'quiet'} onClick={() => go(at + 1)}>
          {solved ? (at === count - 1 ? 'Finish' : 'Next') : 'Skip for now'}
        </button>
      </nav>
    </main>
  )
}

function StepView({ step, id, who, code, onSolved }: { step: Step; id: string; who: Teammate; code?: string; onSolved: () => void }) {
  switch (step.kind) {
    case 'talk':
      return <Talk step={step} />
    case 'choice':
      return <Choice step={step} who={who} onSolved={onSolved} />
    case 'sort':
      return <Sort step={step} onSolved={onSolved} />
    case 'arrange':
      return <Arrange step={step} who={who} onSolved={onSolved} />
    case 'scout':
      return <Scout step={step} onSolved={onSolved} />
    case 'call':
      return (
        <div className="bench">
          <div className="bench-brief">
            <h2 tabIndex={-1}>{step.title}</h2>
            <Prose text={step.body ?? 'The bright line is about to run. Tap the one you think comes after it.'} />
          </div>
          <div className="bench-work">
            <CallThePlay code={step.code} onDone={onSolved} />
          </div>
        </div>
      )
    case 'code':
    case 'pitch':
      return (
        <Bench
          who={who}
          exercise={step}
          code={code ?? step.starter}
          onCode={(next) => update((s) => ({ code: { ...s.code, [id]: next } }))}
          onSolved={onSolved}
        >
          <h2 tabIndex={-1}>{step.title}</h2>
          <Prose text={step.body} />
        </Bench>
      )
  }
}

function FullTime({ lesson, onReplay }: { lesson: LessonType; onReplay: () => void }) {
  const save = useSave()
  const chapter = chapterOf(lesson.id)
  const next = lessonAfter(lesson.id)
  const chapterDone = chapter.lessons.every((l) => l.id in save.done)
  const learned = lesson.learns.map((id) => entryById.get(id)!)

  return (
    <main className="fulltime">
      <section className="cheer">
        {!calm() && <Confetti />}
        <div className="scorers">
          <Critter who={chapter.who} mood="happy" size={190} className="party" />
          <You hearing="win" size={190} />
        </div>
        <h1>{chapterDone ? `${chapter.title}: complete` : 'Goal!'}</h1>
        <p>
          {chapterDone
            ? `You can now: ${chapter.promise[0].toLowerCase()}${chapter.promise.slice(1)}`
            : `You finished “${lesson.title}”${save.name ? `, ${save.name}` : ''}.`}
        </p>
        <div className="controls">
          {next ? (
            <a className="button main" href={`#${next.id}`}>
              Next: {next.title}
            </a>
          ) : (
            <a className="button main" href="#notebook">
              Open your notebook
            </a>
          )}
          <a className="button" href="#home">
            Back to the field
          </a>
          <button type="button" className="quiet" onClick={onReplay}>
            Play it again
          </button>
        </div>
        <Crowd count={24} size={64} from={lesson.id.length} happy />
      </section>
      {learned.length > 0 && (
        <section className="learned">
          <h2>New in your playbook</h2>
          <dl>
            {learned.map((entry) => (
              <div key={entry.id}>
                <dt>{entry.name}</dt>
                <dd>
                  <Inline text={entry.plain} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </main>
  )
}

const Confetti = () => (
  <div className="confetti" aria-hidden="true">
    {Array.from({ length: 26 }, (_, i) => (
      <span
        key={i}
        style={{
          left: `${(i * 37) % 100}%`,
          animationDelay: `${((i * 53) % 100) / 70}s`,
          animationDuration: `${2.4 + ((i * 29) % 100) / 60}s`,
        }}
      >
        <Critter who={fans[(i * 5) % fans.length]} size={20 + (i % 3) * 8} />
      </span>
    ))}
  </div>
)
